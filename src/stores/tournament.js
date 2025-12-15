import { ref, computed, registerRuntimeCompiler } from 'vue'
import { defineStore } from 'pinia'
// import data from 'https://disk.yandex.ru/d/p-uN8P__nNemKw'
 import data from '@/data/data.json'
import { TournamentGenerator } from '@/utils/tournamentGenerator'

function parseFormData(formDataArray) {
  return formDataArray.map((entry) => {
    const obj = {}

    entry.forEach(([key, value]) => {
      obj[key] = value
    })

    return obj
  })
}

function filteredByDiscipline(structuredData) {
  const filteredData = structuredData.filter(
    (item) =>
      item['Выберите дисциплину'] === 'CS 2(5x5)' &&
      item['Выберите опцию'] === 'Регистрация на турнир',
  )
  return filteredData
}

export const useTournamentStore = defineStore('tournament', () => {
  // Инициализация данных
  const StructuredData = ref(parseFormData(data))
  const TeamsCS2 = ref(filteredByDiscipline(StructuredData.value))
  const ChoicedTeams = ref([])

  const savedBrackets = ref([])

  // Новые данные для турнирной сетки
  const bracket = ref(null)
  const selectedFormat = ref('BO1')
  const selectedBracketType = ref('single-elimination')
  const isLoading = ref(false)

  // Computed свойства
  const teamCount = computed(() => ChoicedTeams.value.length)

  const isValidTeamCount = computed(() => {
    const count = teamCount.value
    return TournamentGenerator.isValidTeamCount(count)
  })

  // И добавьте информацию о структуре:
  const suggestedStructure = computed(() => {
    const count = teamCount.value
    return TournamentGenerator.getSuggestedStructure(count)
  })

  const availableFormats = [
    { value: 'BO1', label: 'Best of 1' },
    { value: 'BO2', label: 'Best of 2' },
    { value: 'BO3', label: 'Best of 3' },
  ]
  const availableBracketTypes = [
    { value: 'single-elimination', label: 'Single Elimination' },
    { value: 'double-elimination', label: 'Double Elimination' },
    { value: 'round-robin', label: 'Round Robin' },
  ]

  // Actions
  function generateBracket() {
    if (ChoicedTeams.value.length < 2) {
      throw new Error('Необходимо минимум 2 команды')
    }

    isLoading.value = true

    try {
      bracket.value = TournamentGenerator.generateBracket(
        ChoicedTeams.value,
        selectedFormat.value,
        selectedBracketType.value,
      )
    } finally {
      isLoading.value = false
    }
  }

  function updateMatch(matchId, updatedData) {
    if (!bracket.value) registerRuntimeCompiler
    const updatedMatch = TournamentGenerator.updateMatch(bracket.value, matchId, updatedData)

    return updatedMatch
  }

  function resetBracket() {
    bracket.value = null
  }

  function setFormat(format) {
    selectedFormat.value = format
    // Перегенерировать сетку при изменении формата
    if (bracket.value) {
      generateBracket()
    }
  }

  function setBracketType(type) {
    selectedBracketType.value = type
    if (bracket.value) {
      generateBracket()
    }
  }
  function findTeamById(teamId) {
    return TeamsCS2.value.find((team) => team['ID'] === teamId)
  }

  function addChoicedTeam(team) {
    if (!ChoicedTeams.value.some((t) => t.ID === team.ID)) {
      ChoicedTeams.value.push(team)
    }
  }

  function removeChoicedTeam(teamId) {
    const index = ChoicedTeams.value.findIndex((team) => team['ID'] === teamId)
    if (index !== -1) {
      ChoicedTeams.value.splice(index, 1)
    }
  }

  function toggleTeamSelection(teamId, isChecked) {
    const team = findTeamById(teamId)
    if (!team) return

    if (isChecked) {
      addChoicedTeam(team)
    } else {
      removeChoicedTeam(teamId)
    }
  }

  function isTeamSelected(teamId) {
    return ChoicedTeams.value.some((team) => team['ID'] === teamId)
  }

  function addAllTeams() {
    ChoicedTeams.value = [...TeamsCS2.value]
    console.log(`Добавлено ${ChoicedTeams.value.length} команд`)
  }

  function clearAllTeams() {
    ChoicedTeams.value = []
    console.log('Все команды очищены')
  }
   function exportBracketToFile(filename = null) {
    if (!bracket.value) {
      throw new Error('Нет активной сетки для экспорта')
    }

    const exportData = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      tournament: {
        name: `Турнирная сетка ${new Date().toLocaleDateString()}`,
        format: selectedFormat.value,
        bracketType: selectedBracketType.value,
        teamCount: teamCount.value,
      },
      bracket: serializeBracketForExport(bracket.value),
      teams: ChoicedTeams.value.map(team => serializeTeam(team)),
      metadata: {
        createdAt: new Date().toISOString(),
        lastModified: new Date().toISOString(),
      }
    }

    const dataStr = JSON.stringify(exportData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })

    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url

    const defaultName = filename || `tournament_bracket_${Date.now()}.tournament`
    link.download = defaultName

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)

    return exportData
  }

  // Импорт сетки из файла
  async function importBracketFromFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = async (event) => {
        try {
          const importedData = JSON.parse(event.target.result)

          // Валидация импортированного файла
          validateImportedData(importedData)

          // Восстанавливаем данные
          await restoreBracketFromImport(importedData)

          resolve(importedData)
        } catch (error) {
          reject(new Error(`Ошибка импорта: ${error.message}`))
        }
      }

      reader.onerror = () => {
        reject(new Error('Ошибка чтения файла'))
      }

      reader.readAsText(file)
    })
  }

  // Импорт из перетаскивания файла
  async function importBracketFromDrop(event) {
    event.preventDefault()

    const files = event.dataTransfer?.files
    if (!files || files.length === 0) {
      throw new Error('Нет файлов для импорта')
    }

    const file = files[0]
    if (!file.name.endsWith('.tournament') && !file.name.endsWith('.json')) {
      throw new Error('Поддерживаются только файлы .tournament или .json')
    }

    return await importBracketFromFile(file)
  }

  // Быстрый экспорт (минимум данных)
  function quickExport() {
    if (!bracket.value) return null

    const minimalExport = {
      bracket: bracket.value,
      teams: ChoicedTeams.value,
      format: selectedFormat.value,
      type: selectedBracketType.value,
    }

    const dataStr = JSON.stringify(minimalExport)
    localStorage.setItem('tournament_quick_export', dataStr)

    return dataStr
  }

  // Быстрый импорт
  function quickImport() {
    const saved = localStorage.getItem('tournament_quick_export')
    if (!saved) return null

    try {
      const imported = JSON.parse(saved)

      if (imported.bracket && imported.teams) {
        bracket.value = imported.bracket
        ChoicedTeams.value = imported.teams
        selectedFormat.value = imported.format || 'BO1'
        selectedBracketType.value = imported.type || 'single-elimination'

        return imported
      }
    } catch (error) {
      console.error('Ошибка быстрого импорта:', error)
    }

    return null
  }

  // Вспомогательные функции
  function serializeBracketForExport(bracketData) {
    // Создаем безопасную копию без циклических ссылок
    const serialized = JSON.parse(JSON.stringify(bracketData, (key, value) => {
      // Заменяем команды на ID для предотвращения дублирования
      if (key === 'team1' || key === 'team2') {
        return value ? { ID: value.ID, name: value['Укажите название команды'] } : null
      }

      // Удаляем временные ссылки, которые могут быть циклическими
      if (key === 'nextMatchId' || key === 'nextLosersMatchId') {
        return value
      }

      return value
    }))

    return serialized
  }

  function serializeTeam(team) {
    return {
      ID: team.ID,
      name: team['Укажите название команды'],
      captain: team['Укажите капитана команды (тг @)'],
      members: team['Перечислите состав команды (игроки, тг @)'],
      discipline: team['Выберите дисциплину'],
      registeredAt: team['Timestamp'],
      // Добавляем дополнительные поля если они есть
      ...(team['Дополнительная информация'] && {
        additionalInfo: team['Дополнительная информация']
      })
    }
  }

  function validateImportedData(data) {
    const requiredFields = ['bracket', 'teams']

    for (const field of requiredFields) {
      if (!data[field]) {
        throw new Error(`Отсутствует обязательное поле: ${field}`)
      }
    }

    if (!Array.isArray(data.teams)) {
      throw new Error('Поле teams должно быть массивом')
    }

    if (!data.bracket.matches || !Array.isArray(data.bracket.matches)) {
      throw new Error('Некорректная структура bracket')
    }
  }

  async function restoreBracketFromImport(importedData) {
    // Восстанавливаем команды
    const restoredTeams = importedData.teams.map(importedTeam => {
      // Пытаемся найти оригинальную команду по ID
      const originalTeam = TeamsCS2.value.find(t => t.ID === importedTeam.ID)

      if (originalTeam) {
        return originalTeam
      }

      // Если не нашли, создаем объект команды из импортированных данных
      return {
        ID: importedTeam.ID,
        'Выберите дисциплину': importedTeam.discipline || 'CS 2(5x5)',
        'Выберите опцию': 'Регистрация на турнир',
        'Укажите название команды': importedTeam.name,
        'Укажите капитана команды (тг @)': importedTeam.captain || '',
        'Перечислите состав команды (игроки, тг @)': importedTeam.members || '',
        'Timestamp': importedTeam.registeredAt || new Date().toISOString(),
        ...(importedTeam.additionalInfo && {
          'Дополнительная информация': importedTeam.additionalInfo
        })
      }
    })

    // Восстанавливаем сетку
    const restoredBracket = JSON.parse(JSON.stringify(importedData.bracket))

    // Восстанавливаем ссылки на команды в матчах
    restoredBracket.matches.forEach(match => {
      if (match.team1 && match.team1.ID) {
        match.team1 = restoredTeams.find(t => t.ID === match.team1.ID) || match.team1
      }
      if (match.team2 && match.team2.ID) {
        match.team2 = restoredTeams.find(t => t.ID === match.team2.ID) || match.team2
      }
    })

    // Обновляем данные в сторе
    ChoicedTeams.value = restoredTeams
    bracket.value = restoredBracket
    selectedFormat.value = importedData.tournament?.format || 'BO1'
    selectedBracketType.value = importedData.tournament?.bracketType || 'single-elimination'

    // Восстанавливаем связи между матчами
    TournamentGenerator.restoreBracketConnections(restoredBracket)
  }

  // Добавляем возможность поделиться сеткой (генерируем ссылку с данными)
  function generateShareableLink() {
    if (!bracket.value) return null

    const exportData = {
      bracket: bracket.value,
      teams: ChoicedTeams.value.map(serializeTeam),
      format: selectedFormat.value,
      type: selectedBracketType.value,
      compressed: true,
    }

    const jsonString = JSON.stringify(exportData)
    const base64String = btoa(encodeURIComponent(jsonString))

    // Создаем URL с хэшем
    const url = new URL(window.location.href)
    url.hash = `#tournament=${base64String}`

    return url.toString()
  }

  // Загрузка из URL
  function loadFromUrl() {
    try {
      const hash = window.location.hash
      if (!hash.includes('tournament=')) return null

      const base64String = hash.split('tournament=')[1]
      const jsonString = decodeURIComponent(atob(base64String))
      const data = JSON.parse(jsonString)

      restoreBracketFromImport(data)
      return data
    } catch (error) {
      console.error('Ошибка загрузки из URL:', error)
      return null
    }
  }

  // Сохранение шаблонов
  function saveAsTemplate(name) {
    if (!bracket.value) return null

    const template = {
      id: `template_${Date.now()}`,
      name: name || `Шаблон ${new Date().toLocaleDateString()}`,
      createdAt: new Date().toISOString(),
      bracketType: selectedBracketType.value,
      format: selectedFormat.value,
      teamCount: teamCount.value,
      structure: suggestedStructure.value,
    }

    const templates = JSON.parse(localStorage.getItem('tournament_templates') || '[]')
    templates.push(template)
    localStorage.setItem('tournament_templates', JSON.stringify(templates))

    return template
  }

  return {
    StructuredData,
    TeamsCS2,
    ChoicedTeams,
    bracket,
    selectedFormat,
    selectedBracketType,
    isLoading,

    teamCount,
    isValidTeamCount,

    availableBracketTypes,
    availableFormats,

    generateBracket,
    updateMatch,
    resetBracket,
    setFormat,
    setBracketType,
    findTeamById,
    addChoicedTeam,
    removeChoicedTeam,
    toggleTeamSelection,
    isTeamSelected,
    addAllTeams,
    clearAllTeams,

    // Экспорт/импорт
    exportBracketToFile,
    importBracketFromFile,
    importBracketFromDrop,
    quickExport,
    quickImport,
    generateShareableLink,
    loadFromUrl,
    saveAsTemplate,
  }
})
