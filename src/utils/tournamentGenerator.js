export class TournamentGenerator {
  static shuffleTeams(teams) {
    for (let i = teams.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [teams[i], teams[j]] = [teams[j], teams[i]];
    }
    return teams;
  }

  static generateSingleEliminationBracket(teams, format) {
    const teamCount = teams.length;
    const matches = [];
    let matchId = 1;

    const bracketStructure = this.getBracketStructure(teamCount);
    const { firstRoundMatches, byeTeams } = bracketStructure;

    const firstRound = [];
    let matchIndex = 0;

    for (const matchTeams of firstRoundMatches) {
      const team1 = matchTeams[0] !== undefined ? teams[matchTeams[0]] : null;
      const team2 = matchTeams[1] !== undefined ? teams[matchTeams[1]] : null;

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
      };

      if (match.isBye && match.team1) {
        match.winner = 'team1';
        match.completed = true;
        match.status = 'completed';
        match.score1 = 1;
        match.score2 = 0;
      }

      firstRound.push(match);
      matchIndex++;
    }
    matches.push(...firstRound);

    let currentRound = firstRound;
    let roundNumber = 2;

    while (currentRound.length > 1) {
      const nextRound = [];
      const matchesInRound = Math.ceil(currentRound.length / 2);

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
        };

        const firstMatchIndex = i * 2;
        const secondMatchIndex = i * 2 + 1;

        if (currentRound[firstMatchIndex]) {
          currentRound[firstMatchIndex].nextMatchId = match.id;
        }
        if (currentRound[secondMatchIndex]) {
          currentRound[secondMatchIndex].nextMatchId = match.id;
        }

        nextRound.push(match);
      }

      matches.push(...nextRound);
      currentRound = nextRound;
      roundNumber++;
    }

    this.advanceAllMatches(matches);

    return {
      matches,
      winnersBracket: matches,
      losersBracket: [],
      grandFinal: null,
      type: 'single-elimination',
      format: format,
      teamCount: teamCount,
      byeTeams: byeTeams,
    };
  }

  static generateDoubleEliminationBracket(teams, format) {
    const teamCount = teams.length;
    const bracketStructure = this.getBracketStructure(teamCount);
    const { firstRoundMatches, byeTeams } = bracketStructure;

    const matches = [];
    let matchId = 1;

    const winnersFirstRound = [];
    let matchIndex = 0;

    for (const matchTeams of firstRoundMatches) {
      const team1 = matchTeams[0] !== undefined ? teams[matchTeams[0]] : null;
      const team2 = matchTeams[1] !== undefined ? teams[matchTeams[1]] : null;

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
      };

      if (match.isBye && match.team1) {
        match.winner = 'team1';
        match.completed = true;
        match.status = 'completed';
        match.score1 = 1;
        match.score2 = 0;
      }

      winnersFirstRound.push(match);
      matchIndex++;
    }
    matches.push(...winnersFirstRound);

    const losersBracketData = this.generateLosersBracket(teamCount, matchId, format);
    matchId = losersBracketData.newMatchId;
    const losersMatches = losersBracketData.matches;
    matches.push(...losersMatches);

    this.connectLosersBracketInternally(losersMatches, teamCount);

    let currentWinnersRound = winnersFirstRound;
    let winnersRoundNumber = 2;
    let matchCounter = 11;

    while (currentWinnersRound.length > 1) {
      const nextWinnersRound = [];
      const matchesInRound = Math.ceil(currentWinnersRound.length / 2);

      for (let i = 0; i < matchesInRound; i++) {
        const match = {
          id: `w${matchCounter++}`,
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
        };

        const firstMatchIndex = i * 2;
        const secondMatchIndex = i * 2 + 1;

        if (currentWinnersRound[firstMatchIndex]) {
          currentWinnersRound[firstMatchIndex].nextMatchId = match.id;
        }
        if (currentWinnersRound[secondMatchIndex]) {
          currentWinnersRound[secondMatchIndex].nextMatchId = match.id;
        }

        nextWinnersRound.push(match);
      }

      matches.push(...nextWinnersRound);
      currentWinnersRound = nextWinnersRound;
      winnersRoundNumber++;
    }

    this.connectWinnersToLosersBracket(matches, teamCount);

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
    };

    const winnersFinalMatch = matches.find(
      m => !m.isLosersBracket && !m.isGrandFinal && !m.nextMatchId
    );

    const losersMatchesSorted = matches
      .filter(m => m.isLosersBracket)
      .sort((a, b) => {
        if (a.round !== b.round) return b.round - a.round;
        return b.matchNumber - a.matchNumber;
      });

    const losersFinalMatch = losersMatchesSorted[0];

    if (winnersFinalMatch) {
      winnersFinalMatch.nextMatchId = grandFinal.id;
    }
    if (losersFinalMatch) {
      losersFinalMatch.nextMatchId = grandFinal.id;
    }

    matches.push(grandFinal);

    TournamentGenerator.advanceAllMatches(matches);

    return {
      matches,
      winnersBracket: matches.filter(m => !m.isLosersBracket && !m.isGrandFinal),
      losersBracket: matches.filter(m => m.isLosersBracket),
      grandFinal: grandFinal,
      type: 'double-elimination',
      format: format,
      teamCount: teamCount,
      byeTeams: byeTeams,
    };
  }

  static generateLosersBracket(teamCount, startMatchId, format = 'BO1') {
    const matches = [];
    let matchCounter = 1;

    const losersStructures = {
      2: { rounds: [] },
      3: { rounds: [{ count: 1, round: 1 }, { count: 1, round: 2 }] },
      4: { rounds: [{ count: 2, round: 1 }, { count: 1, round: 2 }, { count: 1, round: 3 }] },
      5: { rounds: [{ count: 2, round: 1 }, { count: 1, round: 2 }, { count: 1, round: 3 }, { count: 1, round: 4 }] },
      6: { rounds: [{ count: 2, round: 1 }, { count: 2, round: 2 }, { count: 1, round: 3 }, { count: 1, round: 4 }] },
      7: { rounds: [{ count: 2, round: 1 }, { count: 2, round: 2 }, { count: 1, round: 3 }, { count: 1, round: 4 }, { count: 1, round: 5 }] },
      8: {
        rounds: [
          { count: 2, round: 1 },
          { count: 2, round: 2 },
          { count: 1, round: 3 },
          { count: 1, round: 4 },
        ]
      },
      16: {
        rounds: [
          { count: 4, round: 1 },
          { count: 4, round: 2 },
          { count: 2, round: 3 },
          { count: 1, round: 4 },
        ]
      },
    };

    const structure = losersStructures[teamCount] || losersStructures[8];

    for (const roundInfo of structure.rounds) {
      for (let i = 0; i < roundInfo.count; i++) {
        const match = {
          id: `l${matchCounter++}`,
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
          format: format,
          team1technicalWin: false,
          team2technicalWin: false,
          isBye: false,
        };
        matches.push(match);
      }
    }

    const newMatchId = startMatchId + matches.length;
    return { matches, newMatchId };
  }

  static connectLosersBracketInternally(losersMatches, teamCount) {
    const rounds = {};
    losersMatches.forEach(match => {
      if (!rounds[match.round]) rounds[match.round] = [];
      rounds[match.round].push(match);
    });

    Object.keys(rounds).forEach(round => {
      rounds[round].sort((a, b) => a.matchNumber - b.matchNumber);
    });

    const sortedRounds = Object.keys(rounds).map(Number).sort((a, b) => a - b);

    for (let i = 0; i < sortedRounds.length - 1; i++) {
      const currentRound = sortedRounds[i];
      const nextRound = sortedRounds[i + 1];

      const currentMatches = rounds[currentRound];
      const nextMatches = rounds[nextRound];

      if (currentMatches.length === 2 && nextMatches.length === 2) {
        if (currentMatches[0] && nextMatches[0]) {
          currentMatches[0].nextMatchId = nextMatches[0].id;
        }
        if (currentMatches[1] && nextMatches[1]) {
          currentMatches[1].nextMatchId = nextMatches[1].id;
        }
      } else if (currentMatches.length === 2 && nextMatches.length === 1) {
        if (nextMatches[0]) {
          if (currentMatches[0]) {
            currentMatches[0].nextMatchId = nextMatches[0].id;
          }
          if (currentMatches[1]) {
            currentMatches[1].nextMatchId = nextMatches[0].id;
          }
        }
      } else if (currentMatches.length === 1 && nextMatches.length === 1) {
        if (currentMatches[0] && nextMatches[0]) {
          currentMatches[0].nextMatchId = nextMatches[0].id;
        }
      } else if (currentMatches.length === 4 && nextMatches.length === 4) {
        for (let j = 0; j < currentMatches.length; j++) {
          if (currentMatches[j] && nextMatches[j]) {
            currentMatches[j].nextMatchId = nextMatches[j].id;
          }
        }
      } else if (currentMatches.length === 4 && nextMatches.length === 2) {
        if (nextMatches[0]) {
          currentMatches[0].nextMatchId = nextMatches[0].id;
          currentMatches[1].nextMatchId = nextMatches[0].id;
        }
        if (nextMatches[1]) {
          currentMatches[2].nextMatchId = nextMatches[1].id;
          currentMatches[3].nextMatchId = nextMatches[1].id;
        }
      } else if (currentMatches.length === 2 && nextMatches.length === 1 && teamCount === 3) {
        if (nextMatches[0] && currentMatches[0]) {
          currentMatches[0].nextMatchId = nextMatches[0].id;
        }
      }
    }
  }

  static connectWinnersToLosersBracket(allMatches, teamCount) {
    const winnersMatches = allMatches
      .filter(m => !m.isLosersBracket && !m.isGrandFinal)
      .sort((a, b) => {
        const aNum = parseInt(a.id.replace('w', ''));
        const bNum = parseInt(b.id.replace('w', ''));
        return aNum - bNum;
      });

    const losersMatches = allMatches
      .filter(m => m.isLosersBracket)
      .sort((a, b) => a.round - b.round || a.matchNumber - b.matchNumber);

    const connections = {
      8: {
        'w1': 'l1',
        'w2': 'l1',
        'w3': 'l2',
        'w4': 'l2',
        'w11': 'l3',
        'w12': 'l4',
        'w13': 'l6',
      }
    };

    const connectionMap = connections[teamCount] || connections[8];

    winnersMatches.forEach(match => {
      const losersMatchId = connectionMap[match.id];
      if (losersMatchId) {
        const losersMatch = losersMatches.find(m => m.id === losersMatchId);
        if (losersMatch) {
          match.nextLosersMatchId = losersMatch.id;
        }
      }
    });
  }

  static advanceAllMatches(matches) {
    const completedMatches = matches.filter(m => m.completed && m.winner);
    if (completedMatches.length === 0) return;

    completedMatches.sort((a, b) => a.round - b.round || a.matchNumber - b.matchNumber);

    let changesMade = true;
    let iteration = 0;

    while (changesMade && iteration < 10) {
      iteration++;
      changesMade = false;

      for (const match of completedMatches) {
        const changed = this.processMatchAdvancement(matches, match);
        if (changed) {
          changesMade = true;
        }
      }
    }
  }

  static processMatchAdvancement(allMatches, match) {
    if (!match.completed || !match.winner) return false;

    const winnerTeam = match.winner === 'team1' ? match.team1 : match.team2;
    const loserTeam = match.winner === 'team1' ? match.team2 : match.team1;

    let changed = false;

    if (winnerTeam && match.nextMatchId) {
      const nextMatch = allMatches.find(m => m.id === match.nextMatchId);
      if (nextMatch) {
        const advanced = this.advanceTeamToMatch(nextMatch, winnerTeam, match);
        if (advanced) changed = true;
      }
    }

    if (loserTeam && match.nextLosersMatchId && !match.isLosersBracket) {
      const nextLosersMatch = allMatches.find(m => m.id === match.nextLosersMatchId);
      if (nextLosersMatch) {
        const advanced = this.advanceTeamToMatch(nextLosersMatch, loserTeam, match);
        if (advanced) changed = true;
      }
    }

    return changed;
  }

  static advanceTeamToMatch(targetMatch, team, sourceMatch) {
    if (!team) return false;

    const teamId = team.ID || 'unknown';

    if (targetMatch.team1 && targetMatch.team1.ID === teamId) return false;
    if (targetMatch.team2 && targetMatch.team2.ID === teamId) return false;

    if (!targetMatch.team1) {
      targetMatch.team1 = team;
      if (targetMatch.team1 && !targetMatch.team2 && targetMatch.isBye) {
        this.completeByeMatch(targetMatch);
      }
      return true;
    } else if (!targetMatch.team2) {
      targetMatch.team2 = team;
      if (targetMatch.team1 && targetMatch.team2 && targetMatch.isBye) {
        this.completeByeMatch(targetMatch);
      }
      return true;
    }
    return false;
  }

  static updateMatch(bracket, matchId, updatedData) {
    if (!bracket || !bracket.matches) {
      console.error('Invalid bracket structure');
      return null;
    }

    const matchIndex = bracket.matches.findIndex(match => match.id === matchId);
    if (matchIndex === -1) {
      console.error(`Match with id ${matchId} not found`);
      return null;
    }

    const originalMatch = bracket.matches[matchIndex];

    const updatedMatch = {
      ...originalMatch,
      ...updatedData,
      id: originalMatch.id,
      round: originalMatch.round,
      matchNumber: originalMatch.matchNumber,
    };

    if (updatedData.team1technicalWin || updatedData.team2technicalWin) {
      if (updatedData.team1technicalWin) {
        updatedMatch.score1 = 1;
        updatedMatch.score2 = 0;
        updatedMatch.winner = 'team1';
        updatedMatch.completed = true;
        updatedMatch.status = 'completed';
        updatedMatch.team1technicalWin = true;
        updatedMatch.team2technicalWin = false;
      } else if (updatedData.team2technicalWin) {
        updatedMatch.score1 = 0;
        updatedMatch.score2 = 1;
        updatedMatch.winner = 'team2';
        updatedMatch.completed = true;
        updatedMatch.status = 'completed';
        updatedMatch.team1technicalWin = false;
        updatedMatch.team2technicalWin = true;
      }
    } else {
      updatedMatch.team1technicalWin = false;
      updatedMatch.team2technicalWin = false;

      if (updatedData.score1 !== undefined || updatedData.score2 !== undefined) {
        updatedMatch.score1 = updatedData.score1 ?? originalMatch.score1;
        updatedMatch.score2 = updatedData.score2 ?? originalMatch.score2;

        if (updatedMatch.score1 > updatedMatch.score2) {
          updatedMatch.winner = 'team1';
          updatedMatch.completed = true;
          updatedMatch.status = 'completed';
        } else if (updatedMatch.score2 > updatedMatch.score1) {
          updatedMatch.winner = 'team2';
          updatedMatch.completed = true;
          updatedMatch.status = 'completed';
        } else {
          updatedMatch.winner = null;
          if (updatedMatch.score1 === 0 && updatedMatch.score2 === 0) {
            updatedMatch.completed = false;
            updatedMatch.status = updatedData.status || originalMatch.status;
          } else {
            updatedMatch.completed = true;
            updatedMatch.status = 'completed';
            updatedMatch.winner = 'draw';
          }
        }
      }
    }

    if (updatedData.status) {
      switch (updatedData.status) {
        case 'completed':
          updatedMatch.completed = true;
          break;
        case 'scheduled':
        case 'live':
          updatedMatch.completed = false;
          break;
      }
    }

    if (updatedData.team1 !== undefined) {
      updatedMatch.team1 = updatedData.team1;
    }

    if (updatedData.team2 !== undefined) {
      updatedMatch.team2 = updatedData.team2;
    }

    bracket.matches[matchIndex] = updatedMatch;

    if (bracket.type === 'round-robin') {
      this.updateRoundRobinStandings(bracket);
    } else {
      if (updatedMatch.completed && updatedMatch.winner &&
          (!originalMatch.completed || originalMatch.winner !== updatedMatch.winner)) {
        this.processMatchAdvancement(bracket.matches, updatedMatch);
        this.advanceAllMatches(bracket.matches);
      }

      this.updateBracketStructures(bracket);
    }

    return updatedMatch;
  }

  static completeByeMatch(match) {
    if (!match.team1 || !match.team2) return;

    match.winner = 'team1';
    match.completed = true;
    match.status = 'completed';
    match.score1 = 1;
    match.score2 = 0;
    match.team1technicalWin = false;
    match.team2technicalWin = false;
  }

  static getBracketStructure(teamCount) {
    const structures = {
      2: { firstRoundMatches: [[0, 1]], byeTeams: [] },
      3: { firstRoundMatches: [[0], [1, 2]], byeTeams: [0] },
      4: { firstRoundMatches: [[0, 1], [2, 3]], byeTeams: [] },
      5: { firstRoundMatches: [[0], [1, 2], [3, 4]], byeTeams: [0] },
      6: { firstRoundMatches: [[0, 1], [2, 3], [4, 5]], byeTeams: [] },
      7: { firstRoundMatches: [[0], [1, 2], [3, 4], [5, 6]], byeTeams: [0] },
      8: { firstRoundMatches: [[0, 1], [2, 3], [4, 5], [6, 7]], byeTeams: [] },
      9: { firstRoundMatches: [[0], [1, 2], [3, 4], [5, 6], [7, 8]], byeTeams: [0] },
      10: { firstRoundMatches: [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]], byeTeams: [] },
      11: { firstRoundMatches: [[0], [1, 2], [3, 4], [5, 6], [7, 8], [9, 10]], byeTeams: [0] },
      12: { firstRoundMatches: [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11]], byeTeams: [] },
      13: { firstRoundMatches: [[0], [1, 2], [3, 4], [5, 6], [7, 8], [9, 10], [11, 12]], byeTeams: [0] },
      14: { firstRoundMatches: [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11], [12, 13]], byeTeams: [] },
      15: { firstRoundMatches: [[0], [1, 2], [3, 4], [5, 6], [7, 8], [9, 10], [11, 12], [13, 14]], byeTeams: [0] },
      16: { firstRoundMatches: [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11], [12, 13], [14, 15]], byeTeams: [] },
    };

    return structures[teamCount] || structures[16];
  }

  static getNextPowerOfTwo(n) {
    if (n <= 1) return 1;
    return Math.pow(2, Math.ceil(Math.log2(n)));
  }

  static isPowerOfTwo(n) {
    return n > 0 && (n & (n - 1)) === 0;
  }

  static isValidTeamCount(count) {
    return count >= 2 && count <= 16;
  }

  static getSuggestedStructure(count) {
    if (count <= 4) return 'Маленький турнир (2-4 команды)';
    if (count <= 8) return 'Средний турнир (5-8 команд)';
    if (count <= 12) return 'Большой турнир (9-12 команд)';
    return 'Очень большой турнир (13-16 команд)';
  }

  static getWinsRequired(format) {
    switch (format) {
      case 'BO1': return 1;
      case 'BO2': return 2;
      case 'BO3': return 2;
      default: return 1;
    }
  }

  static getMaxMaps(format) {
    switch (format) {
      case 'BO1': return 1;
      case 'BO2': return 2;
      case 'BO3': return 3;
      default: return 1;
    }
  }

  static updateBracketStructures(bracket) {
    if (bracket.type === 'single-elimination') {
      bracket.winnersBracket = bracket.matches;
    } else if (bracket.type === 'double-elimination') {
      bracket.winnersBracket = bracket.matches.filter(m => !m.isLosersBracket && !m.isGrandFinal);
      bracket.losersBracket = bracket.matches.filter(m => m.isLosersBracket);
      bracket.grandFinal = bracket.matches.find(m => m.isGrandFinal);
    }
  }

  static getMatchById(bracket, matchId) {
    return bracket.matches.find(match => match.id === matchId);
  }

  static resetMatch(bracket, matchId) {
    const match = this.getMatchById(bracket, matchId);
    if (!match) return null;

    const resetMatch = {
      ...match,
      score1: 0,
      score2: 0,
      winner: null,
      completed: false,
      status: 'scheduled',
      team1technicalWin: false,
      team2technicalWin: false,
    };

    return this.updateMatch(bracket, matchId, resetMatch);
  }

  static getRounds(matches) {
    if (!matches || !Array.isArray(matches)) return [];

    const rounds = [];
    const maxRound = Math.max(...matches.map(m => m.round));

    for (let i = 1; i <= maxRound; i++) {
      const roundMatches = matches.filter(m => m.round === i);
      if (roundMatches.length > 0) {
        rounds.push({
          number: i,
          matches: roundMatches,
        });
      }
    }

    return rounds;
  }

  static generateBracket(teams, format, bracketType) {
    if (teams.length < 2 || teams.length > 16) {
      throw new Error('Количество команд должно быть от 2 до 16');
    }

    const shuffledTeams = this.shuffleTeams([...teams]);
    switch (bracketType) {
      case 'single-elimination':
        return this.generateSingleEliminationBracket(shuffledTeams, format);
      case 'double-elimination':
        return this.generateDoubleEliminationBracket(shuffledTeams, format);
      case 'round-robin':
        return this.generateRoundRobinBracket(shuffledTeams, format);
      default:
        return this.generateSingleEliminationBracket(shuffledTeams, format);
    }
  }

  static generateRoundRobinBracket(teams, format) {
    const teamCount = teams.length;
    const matches = [];
    let matchId = 1;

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
        };
        matches.push(match);
      }
    }

    matches.sort((a, b) => a.round - b.round || a.matchNumber - b.matchNumber);

    return {
      matches,
      winnersBracket: matches,
      losersBracket: [],
      grandFinal: null,
      type: 'round-robin',
      format: format,
      teamCount: teamCount,
      byeTeams: [],
      groups: [{ name: 'Group A', teams: teams, matches: matches, standings: this.calculateInitialStandings(teams) }],
      standings: this.calculateInitialStandings(teams),
    };
  }

  static getRoundRobinRound(i, j, teamCount) {
    if (teamCount % 2 === 0) {
      const round = (i + j - 1) % (teamCount - 1);
      return round === 0 ? teamCount - 1 : round;
    } else {
      return (i + j) % (teamCount - 1) || teamCount - 1;
    }
  }

  static calculateRoundRobinGroups(matches, teams) {
    return [{
      name: 'Group A',
      teams: teams,
      matches: matches,
      standings: this.calculateInitialStandings(teams),
    }];
  }

  static updateRoundRobinStandings(bracket) {
    if (bracket.type !== 'round-robin') return;

    bracket.standings = this.calculateInitialStandings(
      bracket.groups?.[0]?.teams ||
        Array.from(new Set(bracket.matches.flatMap(m => [m.team1, m.team2].filter(Boolean))))
    );

    const completedMatches = bracket.matches.filter(m => m.completed);

    completedMatches.forEach(match => {
      const team1Standing = bracket.standings.find(s => s.team.ID === match.team1.ID);
      const team2Standing = bracket.standings.find(s => s.team.ID === match.team2.ID);

      if (team1Standing && team2Standing) {
        team1Standing.played++;
        team2Standing.played++;

        team1Standing.scoreFor += match.score1;
        team1Standing.scoreAgainst += match.score2;
        team1Standing.difference = team1Standing.scoreFor - team1Standing.scoreAgainst;

        team2Standing.scoreFor += match.score2;
        team2Standing.scoreAgainst += match.score1;
        team2Standing.difference = team2Standing.scoreFor - team2Standing.scoreAgainst;

        if (match.winner === 'team1') {
          team1Standing.wins++;
          team2Standing.losses++;
          team1Standing.points += 3;
        } else if (match.winner === 'team2') {
          team2Standing.wins++;
          team1Standing.losses++;
          team2Standing.points += 3;
        } else if (match.winner === 'draw') {
          team1Standing.draws++;
          team2Standing.draws++;
          team1Standing.points += 1;
          team2Standing.points += 1;
        }
      }
    });

    bracket.standings.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.difference !== a.difference) return b.difference - a.difference;
      if (b.scoreFor !== a.scoreFor) return b.scoreFor - a.scoreFor;

      const teamNameA = this.getTeamName(a.team);
      const teamNameB = this.getTeamName(b.team);

      return teamNameA.localeCompare(teamNameB);
    });

    if (bracket.groups && bracket.groups.length > 0) {
      bracket.groups[0].standings = bracket.standings;
    }
  }

  static calculateInitialStandings(teams) {
    return teams.map(team => ({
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
    }));
  }

  static getTeamName(team) {
    if (!team) return '';

    return (
      team['Укажите название команды'] ||
      team.name ||
      team.title ||
      team.username ||
      team.id ||
      'Без названия'
    );
  }

  static getRoundName(roundNumber, totalRounds, bracketType = 'single-elimination') {
    if (bracketType === 'round-robin') {
      return `Раунд ${roundNumber}`;
    }

    if (roundNumber === totalRounds) {
      return 'Финал';
    } else if (roundNumber === totalRounds - 1) {
      return 'Полуфинал';
    } else if (roundNumber === totalRounds - 2) {
      return 'Четвертьфинал';
    } else {
      return `Раунд ${roundNumber}`;
    }
  }

  static updateNextMatches(bracket, completedMatch) {
    this.processMatchAdvancement(bracket.matches, completedMatch);
  }

  static advanceCompletedMatches(matches) {
    this.advanceAllMatches(matches);
  }
}