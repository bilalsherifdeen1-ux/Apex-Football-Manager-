import { GoogleGenAI } from "@google/genai";
import { Player, Club, Fixture } from '../types';

// Initialize only if API key is present (handled safely)
const getAIClient = () => {
  if (process.env.API_KEY) {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return null;
};

export const generateMatchReport = async (fixture: Fixture, homeClub: Club, awayClub: Club): Promise<string> => {
  const ai = getAIClient();
  if (!ai) return "Match report unavailable (Offline Mode).";

  const prompt = `
    Write a short, dramatic 1-paragraph newspaper headline and summary (max 50 words) for a football match.
    Home: ${homeClub.name} (${fixture.homeScore})
    Away: ${awayClub.name} (${fixture.awayScore})
    Key Events: ${fixture.events.map(e => `${e.minute}' ${e.type} ${e.description}`).join(', ')}.
    Make it sound like a real sports report.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Match concluded.";
  } catch (error) {
    console.error("AI Error", error);
    return "Match concluded. detailed report unavailable.";
  }
};

export const generateScoutReport = async (player: Player): Promise<string> => {
  const ai = getAIClient();
  if (!ai) return `Local Scout Report: ${player.firstName} is a ${player.age} year old ${player.position}. Rating: ${player.rating}.`;

  const prompt = `
    Act as a senior football scout. Write a brief 2-sentence analysis of this player:
    Name: ${player.firstName} ${player.lastName}
    Age: ${player.age}
    Position: ${player.position}
    Overall Rating: ${player.rating}/99
    Potential: ${player.potential}/99
    Stats: Pace ${player.stats.pace}, Shot ${player.stats.shooting}, Pass ${player.stats.passing}, Def ${player.stats.defense}.
    Value: $${(player.marketValue / 1000000).toFixed(1)}M.
    Is he a good signing?
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Scout report pending.";
  } catch (error) {
    return "Scout is currently unavailable.";
  }
};
