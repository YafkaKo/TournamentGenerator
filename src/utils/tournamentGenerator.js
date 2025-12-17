export class TournamentGenerator {
  static shuffleTeams(teams) {
    for (let i = teams.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[teams[i], teams[j]] = [teams[j], teams[i]]
    }
    return teams
  }

  static generateSingleEliminationBracket(teams, format) {
    const teamCount = teams.length
    const matches = []
    let matchId = 1

    const bracketStructure = this.getBracketStructure(teamCount)
    const { firstRoundMatches, byeTeams } = bracketStructure

    const firstRound = []
    let matchIndex = 0

    for (const matchTeams of firstRoundMatches) {
      const team1 = matchTeams[0] !== undefined ? teams[matchTeams[0]] : null
      const team2 = matchTeams[1] !== undefined ? teams[matchTeams[1]] : null

      const match = {
        id: `m${matchId++}`,
        round: 1,
        matchNumber: matchIndex + 1,
        team1: team1,
        team2: team2,
        score1: 0,
        score2: 0,
        winner: null,
        completed: false,
        status: 'scheduled',
        nextMatchId: null,
        format: format,
        team1technicalWin: false,
        team2technicalWin: false,
        isBye: matchTeams.length === 1,
      }

      if (match.isBye && match.team1) {
        match.winner = 'team1'
        match.completed = true
        match.status = 'completed'
        match.score1 = 1
        match.score2 = 0
      }

      firstRound.push(match)
      matchIndex++
    }
    matches.push(...firstRound)

    let currentRound = firstRound
    let roundNumber = 2

    while (currentRound.length > 1) {
      const nextRound = []
      const matchesInRound = Math.ceil(currentRound.length / 2)

      for (let i = 0; i < matchesInRound; i++) {
        const match = {
          id: `m${matchId++}`,
          round: roundNumber,
          matchNumber: i + 1,
          team1: null,
          team2: null,
          score1: 0,
          score2: 0,
          winner: null,
          completed: false,
          status: 'scheduled',
          nextMatchId: null,
          format: format,
          team1technicalWin: false,
          team2technicalWin: false,
          isBye: false,
        }

        const firstMatchIndex = i * 2
        const secondMatchIndex = i * 2 + 1

        if (currentRound[firstMatchIndex]) {
          currentRound[firstMatchIndex].nextMatchId = match.id
        }
        if (currentRound[secondMatchIndex]) {
          currentRound[secondMatchIndex].nextMatchId = match.id
        }

        nextRound.push(match)
      }

      matches.push(...nextRound)
      currentRound = nextRound
      roundNumber++
    }

    TournamentGenerator.advanceCompletedMatches(matches)

    return {
      matches,
      winnersBracket: matches,
      losersBracket: [],
      grandFinal: null,
      type: 'single-elimination',
      format: format,
      teamCount: teamCount,
      byeTeams: byeTeams,
    }
  }

  static generateDoubleEliminationBracket(teams, format) {
    const teamCount = teams.length

    const bracketStructure = this.getBracketStructure(teamCount)
    const { firstRoundMatches, byeTeams } = bracketStructure

    const matches = []
    let matchId = 1

    const winnersFirstRound = []
    let matchIndex = 0

    for (const matchTeams of firstRoundMatches) {
      const team1 = matchTeams[0] !== undefined ? teams[matchTeams[0]] : null
      const team2 = matchTeams[1] !== undefined ? teams[matchTeams[1]] : null

      const match = {
        id: `w${matchId++}`,
        round: 1,
        matchNumber: matchIndex + 1,
        team1: team1,
        team2: team2,
        score1: 0,
        score2: 0,
        winner: null,
        completed: false,
        status: 'scheduled',
        nextMatchId: null,
        nextLosersMatchId: null,
        isLosersBracket: false,
        format: format,
        team1technicalWin: false,
        team2technicalWin: false,
        isBye: matchTeams.length === 1,
      }

      if (match.isBye && match.team1) {
        match.winner = 'team1'
        match.completed = true
        match.status = 'completed'
        match.score1 = 1
        match.score2 = 0
        console.log(
          `Матч Winners ${match.id} создан с автоматическим проходом для команды ${match.team1['Укажите название команды']}`,
        )
      }

      winnersFirstRound.push(match)
      matchIndex++
    }
    matches.push(...winnersFirstRound)

    const losersRounds = this.generateLosersBracketStructure(teamCount, matchId)
    console.log(losersRounds)
    matchId = losersRounds.newMatchId

    matches.push(...losersRounds.matches)

    this.connectWinnersToLosersBracket(winnersFirstRound, losersRounds.matches)

    let currentWinnersRound = winnersFirstRound
    let winnersRoundNumber = 2

    while (currentWinnersRound.length > 1) {
      const nextWinnersRound = []
      const matchesInRound = Math.ceil(currentWinnersRound.length / 2)

      for (let i = 0; i < matchesInRound; i++) {
        const match = {
          id: `w${matchId++}`,
          round: winnersRoundNumber,
          matchNumber: i + 1,
          team1: null,
          team2: null,
          score1: 0,
          score2: 0,
          winner: null,
          completed: false,
          status: 'scheduled',
          nextMatchId: null,
          nextLosersMatchId: null,
          isLosersBracket: false,
          format: format,
          team1technicalWin: false,
          team2technicalWin: false,
          isBye: false,
        }

        const firstMatchIndex = i * 2
        const secondMatchIndex = i * 2 + 1

        if (currentWinnersRound[firstMatchIndex]) {
          currentWinnersRound[firstMatchIndex].nextMatchId = match.id
        }
        if (currentWinnersRound[secondMatchIndex]) {
          currentWinnersRound[secondMatchIndex].nextMatchId = match.id
        }

        nextWinnersRound.push(match)
      }

      matches.push(...nextWinnersRound)
      currentWinnersRound = nextWinnersRound
      winnersRoundNumber++
    }

    const grandFinal = {
      id: `gf${matchId++}`,
      round: 1,
      matchNumber: 1,
      team1: null,
      team2: null,
      score1: 0,
      score2: 0,
      winner: null,
      completed: false,
      status: 'scheduled',
      nextMatchId: null,
      isLosersBracket: false,
      format: format,
      isGrandFinal: true,
      team1technicalWin: false,
      team2technicalWin: false,
    }

    const winnersFinal = matches.find(
      (m) => !m.isLosersBracket && !m.nextMatchId && !m.isGrandFinal,
    )
    const losersFinal = matches.find((m) => m.isLosersBracket && !m.nextMatchId)

    if (winnersFinal) {
      winnersFinal.nextMatchId = grandFinal.id
    }
    if (losersFinal) {
      losersFinal.nextMatchId = grandFinal.id
    }

    matches.push(grandFinal)

    TournamentGenerator.advanceCompletedMatches(matches)
    return {
      matches,
      winnersBracket: matches.filter((m) => !m.isLosersBracket && !m.isGrandFinal),
      losersBracket: matches.filter((m) => m.isLosersBracket),
      grandFinal: grandFinal,
      type: 'double-elimination',
      format: format,
      teamCount: teamCount,
      byeTeams: byeTeams,
    }
  }

  static generateLosersBracketStructure(teamCount, startMatchId) {
    const matches = []
    let matchId = startMatchId

    const losersStructures = {
      3: {
        rounds: [{ count: 1, round: 1 }],
        finalRound: 2,
      },
      4: {
        rounds: [
          { count: 2, round: 1 },
          { count: 1, round: 2 },
        ],
        finalRound: 3,
      },
      5: {
        rounds: [
          { count: 2, round: 1 },
          { count: 1, round: 2 },
        ],
        finalRound: 3,
      },
      6: {
        rounds: [
          { count: 2, round: 1 },
          { count: 2, round: 2 },
          { count: 1, round: 3 },
        ],
        finalRound: 4,
      },
      7: {
        rounds: [
          { count: 2, round: 1 },
          { count: 2, round: 2 },
          { count: 1, round: 3 },
        ],
        finalRound: 4,
      },
      8: {
        rounds: [
          { count: 4, round: 1 },
          { count: 2, round: 2 },
          { count: 1, round: 3 },
        ],
        finalRound: 4,
      },
    }

    const structure = losersStructures[teamCount] || losersStructures[8]

    for (const roundInfo of structure.rounds) {
      for (let i = 0; i < roundInfo.count; i++) {
        const match = {
          id: `l${matchId++}`,
          round: roundInfo.round,
          matchNumber: i + 1,
          team1: null,
          team2: null,
          score1: 0,
          score2: 0,
          winner: null,
          completed: false,
          status: 'scheduled',
          nextMatchId: null,
          isLosersBracket: true,
          format: 'BO1',
          team1technicalWin: false,
          team2technicalWin: false,
          isBye: false,
        }
        matches.push(match)
      }
    }

    this.connectLosersBracketMatches(matches, structure)

    return {
      matches,
      newMatchId: matchId,
    }
  }

  static connectLosersBracketMatches(matches, structure) {
    const rounds = {}

    matches.forEach((match) => {
      if (!rounds[match.round]) {
        rounds[match.round] = []
      }
      rounds[match.round].push(match)
    })

    for (let roundNum = 1; roundNum < structure.finalRound; roundNum++) {
      const currentRound = rounds[roundNum] || []
      const nextRound = rounds[roundNum + 1] || []

      for (let i = 0; i < currentRound.length; i += 2) {
        const nextMatchIndex = Math.floor(i / 2)
        if (nextRound[nextMatchIndex]) {
          if (currentRound[i]) currentRound[i].nextMatchId = nextRound[nextMatchIndex].id
          if (currentRound[i + 1]) currentRound[i + 1].nextMatchId = nextRound[nextMatchIndex].id
        }
      }
    }
  }

  static connectWinnersToLosersBracket(winnersFirstRound, losersMatches) {
    const losersFirstRound = losersMatches.filter((m) => m.round === 1 && m.isLosersBracket)

    if (losersFirstRound.length >= 2) {
      if (winnersFirstRound[0]) {
        winnersFirstRound[0].nextLosersMatchId = losersFirstRound[0].id
      }
      if (winnersFirstRound[1]) {
        winnersFirstRound[1].nextLosersMatchId = losersFirstRound[1].id
      }
      if (winnersFirstRound[2]) {
        winnersFirstRound[2].nextLosersMatchId = losersFirstRound[1]?.id
      }
    }
  }
  static getBracketStructure(teamCount) {
    const structures = {
      2: {
        firstRoundMatches: [[0, 1]],
        byeTeams: [],
      },
      3: {
        firstRoundMatches: [[0], [1, 2]],
        byeTeams: [0],
      },
      4: {
        firstRoundMatches: [
          [0, 1],
          [2, 3],
        ],
        byeTeams: [],
      },
      5: {
        firstRoundMatches: [[0], [1, 2], [3, 4]],
        byeTeams: [0],
      },
      6: {
        firstRoundMatches: [
          [0, 1],
          [2, 3],
          [4, 5],
        ],
        byeTeams: [],
      },
      7: {
        firstRoundMatches: [[0], [1, 2], [3, 4], [5, 6]],
        byeTeams: [0],
      },
      8: {
        firstRoundMatches: [
          [0, 1],
          [2, 3],
          [4, 5],
          [6, 7],
        ],
        byeTeams: [],
      },
      9: {
        firstRoundMatches: [[0], [1, 2], [3, 4], [5, 6], [7, 8]],
        byeTeams: [0],
      },
      10: {
        firstRoundMatches: [
          [0, 1],
          [2, 3],
          [4, 5],
          [6, 7],
          [8, 9],
        ],
        byeTeams: [],
      },
      11: {
        firstRoundMatches: [[0], [1, 2], [3, 4], [5, 6], [7, 8], [9, 10]],
        byeTeams: [0],
      },
      12: {
        firstRoundMatches: [
          [0, 1],
          [2, 3],
          [4, 5],
          [6, 7],
          [8, 9],
          [10, 11],
        ],
        byeTeams: [],
      },
      13: {
        firstRoundMatches: [[0], [1, 2], [3, 4], [5, 6], [7, 8], [9, 10], [11, 12]],
        byeTeams: [0],
      },
      14: {
        firstRoundMatches: [
          [0, 1],
          [2, 3],
          [4, 5],
          [6, 7],
          [8, 9],
          [10, 11],
          [12, 13],
        ],
        byeTeams: [],
      },
      15: {
        firstRoundMatches: [[0], [1, 2], [3, 4], [5, 6], [7, 8], [9, 10], [11, 12], [13, 14]],
        byeTeams: [0],
      },
      16: {
        firstRoundMatches: [
          [0, 1],
          [2, 3],
          [4, 5],
          [6, 7],
          [8, 9],
          [10, 11],
          [12, 13],
          [14, 15],
        ],
        byeTeams: [],
      },
    }

    return structures[teamCount] || structures[16]
  }

  static getNextPowerOfTwo(n) {
    if (n <= 1) return 1
    return Math.pow(2, Math.ceil(Math.log2(n)))
  }

  static isPowerOfTwo(n) {
    return n > 0 && (n & (n - 1)) === 0
  }

  static isValidTeamCount(count) {
    return count >= 2 && count <= 16
  }

  static getSuggestedStructure(count) {
    if (count <= 4) return 'Маленький турнир (2-4 команды)'
    if (count <= 8) return 'Средний турнир (5-8 команд)'
    if (count <= 12) return 'Большой турнир (9-12 команд)'
    return 'Очень большой турнир (13-16 команд)'
  }

  static getWinsRequired(format) {
    switch (format) {
      case 'BO1':
        return 1
      case 'BO2':
        return 2
      case 'BO3':
        return 2
      default:
        return 1
    }
  }

  static getMaxMaps(format) {
    switch (format) {
      case 'BO1':
        return 1
      case 'BO2':
        return 2
      case 'BO3':
        return 3
      default:
        return 1
    }
  }

  static updateNextMatches(bracket, completedMatch) {
    let winnerTeam = null
    let loserTeam = null

    if (completedMatch.winner === 'team1') {
      winnerTeam = completedMatch.team1
      loserTeam = completedMatch.team2
    } else if (completedMatch.winner === 'team2') {
      winnerTeam = completedMatch.team2
      loserTeam = completedMatch.team1
    }

    if (winnerTeam && completedMatch.nextMatchId) {
      const nextMatch = bracket.matches.find((m) => m.id === completedMatch.nextMatchId)
      if (nextMatch) {
        TournamentGenerator.advanceTeamToMatch(nextMatch, winnerTeam, completedMatch)
      }
    }

    if (loserTeam && completedMatch.nextLosersMatchId && !completedMatch.isLosersBracket) {
      const nextLosersMatch = bracket.matches.find((m) => m.id === completedMatch.nextLosersMatchId)
      if (nextLosersMatch) {
        TournamentGenerator.advanceTeamToMatch(nextLosersMatch, loserTeam, completedMatch)
      }
    }

    if (winnerTeam && completedMatch.nextMatchId && completedMatch.isLosersBracket) {
      const nextLosersMatch = bracket.matches.find((m) => m.id === completedMatch.nextMatchId)
      if (nextLosersMatch) {
        TournamentGenerator.advanceTeamToMatch(nextLosersMatch, winnerTeam, completedMatch)
      }
    }

    if (completedMatch.nextMatchId) {
      const nextMatch = bracket.matches.find((m) => m.id === completedMatch.nextMatchId)
      if (nextMatch && nextMatch.team1 && nextMatch.team2 && nextMatch.isBye) {
        TournamentGenerator.completeByeMatch(nextMatch)
      }
    }
  }
  static completeByeMatch(match) {
    if (!match.team1 || !match.team2) return

    match.winner = 'team1'
    match.completed = true
    match.status = 'completed'
    match.score1 = 1
    match.score2 = 0
    match.team1technicalWin = false
    match.team2technicalWin = false
  }

  static advanceTeamToMatch(targetMatch, team, sourceMatch) {
    if (!team) return

    if (!targetMatch.team1) {
      targetMatch.team1 = team
      if (targetMatch.team1 && !targetMatch.team2 && targetMatch.isBye) {
        this.completeByeMatch(targetMatch)
        return
      }
      return
    } else if (!targetMatch.team2 && targetMatch.team1.ID != team.ID) {
      targetMatch.team2 = team
      if (targetMatch.team1 && !targetMatch.team2 && targetMatch.isBye) {
        this.completeByeMatch(targetMatch)
        return
      }
      return
    }
  }

  static updateBracketStructures(bracket) {
    if (bracket.type === 'single-elimination') {
      bracket.winnersBracket = bracket.matches
    } else if (bracket.type === 'double-elimination') {
      bracket.winnersBracket = bracket.matches.filter((m) => !m.isLosersBracket && !m.isGrandFinal)
      bracket.losersBracket = bracket.matches.filter((m) => m.isLosersBracket)
      bracket.grandFinal = bracket.matches.find((m) => m.isGrandFinal)
    }
  }

  static getMatchById(bracket, matchId) {
    return bracket.matches.find((match) => match.id === matchId)
  }

  static resetMatch(bracket, matchId) {
    const match = this.getMatchById(bracket, matchId)
    if (!match) return null

    const resetMatch = {
      ...match,
      score1: 0,
      score2: 0,
      winner: null,
      completed: false,
      status: 'scheduled',
      team1technicalWin: false,
      team2technicalWin: false,
    }

    return this.updateMatch(bracket, matchId, resetMatch)
  }

  static getRounds(matches) {
    if (!matches || !Array.isArray(matches)) return []

    const rounds = []
    const maxRound = Math.max(...matches.map((m) => m.round))

    for (let i = 1; i <= maxRound; i++) {
      const roundMatches = matches.filter((m) => m.round === i)
      if (roundMatches.length > 0) {
        rounds.push({
          number: i,
          matches: roundMatches,
        })
      }
    }

    return rounds
  }

  static advanceCompletedMatches(matches) {
    const firstRoundMatches = matches.filter((m) => m.round === 1 && m.completed)

    for (const match of firstRoundMatches) {
      if (match.completed && match.winner && match.nextMatchId) {
        TournamentGenerator.updateNextMatches({ matches }, match)
      }
    }

    let hasChanges = true
    while (hasChanges) {
      hasChanges = false
      const completedMatches = matches.filter((m) => m.completed && m.winner && m.nextMatchId)

      for (const match of completedMatches) {
        const nextMatch = matches.find((m) => m.id === match.nextMatchId)
        if (nextMatch && !nextMatch.completed) {
          const beforeTeam1 = nextMatch.team1
          const beforeTeam2 = nextMatch.team2

          TournamentGenerator.updateNextMatches({ matches }, match)

          if (nextMatch.team1 !== beforeTeam1 || nextMatch.team2 !== beforeTeam2) {
            hasChanges = true
          }
        }
      }
    }
  }

  static generateBracket(teams, format, bracketType) {
    if (teams.length < 2 || teams.length > 16) {
      throw new Error('Количество команд должно быть от 2 до 16')
    }

    const shuffledTeams = this.shuffleTeams([...teams])
    switch (bracketType) {
      case 'single-elimination':
        return this.generateSingleEliminationBracket(shuffledTeams, format)
      case 'double-elimination':
        return this.generateDoubleEliminationBracket(shuffledTeams, format)
      case 'round-robin':
        return this.generateRoundRobinBracket(shuffledTeams, format)
      default:
        return this.generateSingleEliminationBracket(shuffledTeams, format)
    }
  }

  static generateRoundRobinBracket(teams, format) {
    const teamCount = teams.length
    const matches = []
    let matchId = 1

    for (let i = 0; i < teamCount; i++) {
      for (let j = i + 1; j < teamCount; j++) {
        const match = {
          id: `rr${matchId++}`,
          round: this.getRoundRobinRound(i, j, teamCount),
          matchNumber: matchId - 1,
          team1: teams[i],
          team2: teams[j],
          score1: 0,
          score2: 0,
          winner: null,
          completed: false,
          status: 'scheduled',
          nextMatchId: null,
          format: format,
          team1technicalWin: false,
          team2technicalWin: false,
          isBye: false,
          group: 'A',
        }
        matches.push(match)
      }
    }

    matches.sort((a, b) => a.round - b.round || a.matchNumber - b.matchNumber)

    return {
      matches,
      winnersBracket: matches,
      losersBracket: [],
      grandFinal: null,
      type: 'round-robin',
      format: format,
      teamCount: teamCount,
      byeTeams: [],
      groups: this.calculateRoundRobinGroups(matches, teams),
      standings: this.calculateInitialStandings(teams),
    }
  }

  static getRoundRobinRound(i, j, teamCount) {
    if (teamCount % 2 === 0) {
      const round = (i + j - 1) % (teamCount - 1)
      return round === 0 ? teamCount - 1 : round
    } else {
      return (i + j) % (teamCount - 1) || teamCount - 1
    }
  }

  static calculateRoundRobinGroups(matches, teams) {
    const groupA = {
      name: 'Group A',
      teams: teams,
      matches: matches,
      standings: this.calculateInitialStandings(teams),
    }

    return [groupA]
  }

  static calculateInitialStandings(teams) {
    return teams.map((team) => ({
      team: team,
      played: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      points: 0,
      scoreFor: 0,
      scoreAgainst: 0,
      difference: 0,
    }))
  }
  static updateMatch(bracket, matchId, updatedData) {
    if (!bracket || !bracket.matches) {
      console.error('Invalid bracket structure')
      return null
    }

    const matchIndex = bracket.matches.findIndex((match) => match.id === matchId)
    if (matchIndex === -1) {
      console.error(`Match with id ${matchId} not found`)
      return null
    }

    const originalMatch = bracket.matches[matchIndex]

    const updatedMatch = {
      ...originalMatch,
      ...updatedData,
      id: originalMatch.id,
      round: originalMatch.round,
      matchNumber: originalMatch.matchNumber,
    }

    if (updatedData.team1technicalWin || updatedData.team2technicalWin) {

      if (updatedData.team1technicalWin) {
        updatedMatch.score1 = 1
        updatedMatch.score2 = 0
        updatedMatch.winner = 'team1'
        updatedMatch.completed = true
        updatedMatch.status = 'completed'
        updatedMatch.team1technicalWin = true
        updatedMatch.team2technicalWin = false
      } else if (updatedData.team2technicalWin) {
        updatedMatch.score1 = 0
        updatedMatch.score2 = 1
        updatedMatch.winner = 'team2'
        updatedMatch.completed = true
        updatedMatch.status = 'completed'
        updatedMatch.team1technicalWin = false
        updatedMatch.team2technicalWin = true
      }
    } else {
      updatedMatch.team1technicalWin = false
      updatedMatch.team2technicalWin = false

      if (updatedData.score1 !== undefined || updatedData.score2 !== undefined) {
        updatedMatch.score1 = updatedData.score1 ?? originalMatch.score1
        updatedMatch.score2 = updatedData.score2 ?? originalMatch.score2

        if (updatedMatch.score1 > updatedMatch.score2) {
          updatedMatch.winner = 'team1'
          updatedMatch.completed = true
          updatedMatch.status = 'completed'
        } else if (updatedMatch.score2 > updatedMatch.score1) {
          updatedMatch.winner = 'team2'
          updatedMatch.completed = true
          updatedMatch.status = 'completed'
        } else {
          updatedMatch.winner = null
          if (updatedMatch.score1 === 0 && updatedMatch.score2 === 0) {
            updatedMatch.completed = false
            updatedMatch.status = updatedData.status || originalMatch.status
          } else {
            updatedMatch.completed = true
            updatedMatch.status = 'completed'
            updatedMatch.winner = 'draw'
          }
        }
      }
    }

    if (updatedData.status) {
      switch (updatedData.status) {
        case 'completed':
          updatedMatch.completed = true
          break
        case 'scheduled':
        case 'live':
          updatedMatch.completed = false
          break
      }
    }

    if (updatedData.team1 !== undefined) {
      updatedMatch.team1 = updatedData.team1
    }

    if (updatedData.team2 !== undefined) {
      updatedMatch.team2 = updatedData.team2
    }

    bracket.matches[matchIndex] = updatedMatch

    if (bracket.type === 'round-robin') {
      this.updateRoundRobinStandings(bracket)
    } else {
      if (updatedMatch.completed && updatedMatch.winner) {
        TournamentGenerator.updateNextMatches(bracket, updatedMatch)

        TournamentGenerator.advanceCompletedMatches(bracket.matches)
      }

      TournamentGenerator.updateBracketStructures(bracket)
    }
    return updatedMatch
  }

  static updateRoundRobinStandings(bracket) {
    if (bracket.type !== 'round-robin') return

    bracket.standings = this.calculateInitialStandings(
      bracket.groups?.[0]?.teams ||
        Array.from(new Set(bracket.matches.flatMap((m) => [m.team1, m.team2].filter(Boolean)))),
    )

    const completedMatches = bracket.matches.filter((m) => m.completed)

    completedMatches.forEach((match) => {
      const team1Standing = bracket.standings.find((s) => s.team.ID === match.team1.ID)
      const team2Standing = bracket.standings.find((s) => s.team.ID === match.team2.ID)

      if (team1Standing && team2Standing) {
        team1Standing.played++
        team2Standing.played++

        team1Standing.scoreFor += match.score1
        team1Standing.scoreAgainst += match.score2
        team1Standing.difference = team1Standing.scoreFor - team1Standing.scoreAgainst

        team2Standing.scoreFor += match.score2
        team2Standing.scoreAgainst += match.score1
        team2Standing.difference = team2Standing.scoreFor - team2Standing.scoreAgainst

        if (match.winner === 'team1') {
          team1Standing.wins++
          team2Standing.losses++
          team1Standing.points += 3
        } else if (match.winner === 'team2') {
          team2Standing.wins++
          team1Standing.losses++
          team2Standing.points += 3
        } else if (match.winner === 'draw') {
          team1Standing.draws++
          team2Standing.draws++
          team1Standing.points += 1
          team2Standing.points += 1
        }
      }
    })

    bracket.standings.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points
      if (b.difference !== a.difference) return b.difference - a.difference
      if (b.scoreFor !== a.scoreFor) return b.scoreFor - a.scoreFor

      const teamNameA = this.getTeamName(a.team)
      const teamNameB = this.getTeamName(b.team)

      return teamNameA.localeCompare(teamNameB)
    })

    if (bracket.groups && bracket.groups.length > 0) {
      bracket.groups[0].standings = bracket.standings
    }
  }

  static calculateInitialStandings(teams) {
    return teams.map((team) => ({
      team: team,
      played: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      points: 0,
      scoreFor: 0,
      scoreAgainst: 0,
      difference: 0,
      teamName: this.getTeamName(team),
    }))
  }

  static getTeamName(team) {
    if (!team) return ''

    return (
      team['Укажите название команды'] ||
      team.name ||
      team.title ||
      team.username ||
      team.id ||
      'Без названия'
    )
  }

  static getRoundName(roundNumber, totalRounds, bracketType = 'single-elimination') {
    if (bracketType === 'round-robin') {
      return `Раунд ${roundNumber}`
    }

    if (roundNumber === totalRounds) {
      return 'Финал'
    } else if (roundNumber === totalRounds - 1) {
      return 'Полуфинал'
    } else if (roundNumber === totalRounds - 2) {
      return 'Четвертьфинал'
    } else {
      return `Раунд ${roundNumber}`
    }
  }
}
