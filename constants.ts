
import { Position } from './types';

// Expanded Global Name Lists
export const FIRST_NAMES = [
  "James", "John", "Robert", "Michael", "David", "William", "Richard", "Joseph", "Thomas", "Charles", // English
  "Antonio", "Jose", "Manuel", "Francisco", "David", "Juan", "Javier", "Jose Antonio", "Daniel", "Francisco Javier", // Spanish
  "Jean", "Pierre", "Michel", "Philippe", "Alain", "Patrick", "Nicolas", "Christophe", "Pascal", "Laurent", // French
  "Andreas", "Michael", "Christian", "Thomas", "Stefan", "Frank", "Martin", "Jurgen", "Torsten", "Hans", // German
  "Marco", "Alessandro", "Giuseppe", "Flavio", "Luca", "Roberto", "Antonio", "Salvatore", "Francesco", "Giovanni", // Italian
  "Lucas", "Matheus", "Pedro", "Guilherme", "Gustavo", "Rafael", "Felipe", "Bernardo", "Nicolas", "Gabriel", // Portuguese/Brazilian
  "Liam", "Noah", "Oliver", "Elijah", "James", "William", "Benjamin", "Lucas", "Henry", "Theodore", // Modern English
  "Wei", "Hao", "Yi", "Xin", "Lei", "Jun", "Yang", "Yong", "Jie", "Min", // Chinese
  "Hiroshi", "Kenji", "Takashi", "Akira", "Kazuo", "Takeshi", "Masao", "Yoshiro", "Yoshio", "Hideo", // Japanese
  "Mohammed", "Ahmed", "Ali", "Omar", "Hassan", "Hussein", "Ibrahim", "Mustafa", "Yusuf", "Abdullah" // Arabic
];

export const LAST_NAMES = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", // English/Spanish
  "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin",
  "Muller", "Schmidt", "Schneider", "Fischer", "Weber", "Meyer", "Wagner", "Becker", "Schulz", "Hoffmann", // German
  "Rossi", "Russo", "Ferrari", "Esposito", "Bianchi", "Romano", "Colombo", "Ricci", "Marino", "Greco", // Italian
  "Silva", "Santos", "Ferreira", "Pereira", "Oliveira", "Costa", "Rodrigues", "Martins", "Jesus", "Sousa", // Portuguese
  "Dubois", "Laurent", "Lefevre", "Michel", "Moreau", "Simon", "Leroy", "Roux", "David", "Bertrand", // French
  "Kim", "Lee", "Park", "Choi", "Jung", "Kang", "Cho", "Yoon", "Jang", "Lim", // Korean
  "Sato", "Suzuki", "Takahashi", "Tanaka", "Watanabe", "Ito", "Yamamoto", "Nakamura", "Kobayashi", "Kato", // Japanese
  "Ivanov", "Smirnov", "Kuznetsov", "Popov", "Vasiliev", "Petrov", "Sokolov", "Mikhailov", "Fedorov", "Morozov" // Russian
];

export const LEAGUE_PRESETS = [
  { name: "English Premier", region: "UK", tier: 1, color: "#3b82f6", cities: ["London", "Manchester", "Liverpool", "Birmingham", "Leeds", "Newcastle", "Sheffield", "Leicester"] },
  { name: "La Liga Elite", region: "Europe", tier: 1, color: "#f59e0b", cities: ["Madrid", "Barcelona", "Valencia", "Seville", "Bilbao", "Malaga", "Zaragoza", "Murcia"] },
  { name: "Bundesliga Pro", region: "Europe", tier: 1, color: "#ef4444", cities: ["Berlin", "Munich", "Dortmund", "Hamburg", "Leipzig", "Cologne", "Frankfurt", "Stuttgart"] },
  { name: "Serie A Calcio", region: "Europe", tier: 1, color: "#10b981", cities: ["Rome", "Milan", "Naples", "Turin", "Florence", "Genoa", "Bologna", "Verona"] },
  { name: "Major League", region: "Americas", tier: 2, color: "#6366f1", cities: ["New York", "Los Angeles", "Chicago", "Miami", "Seattle", "Toronto", "Atlanta", "Dallas"] }
];

export const CLUB_SUFFIXES = ["FC", "United", "City", "Rovers", "Athletic", "Real", "Sporting", "Dynamo", "Inter", "AC"];

export const POSITIONS: Position[] = [Position.GK, Position.DEF, Position.MID, Position.FWD];

export const COLORS = [
  "#ef4444", "#f97316", "#f59e0b", "#84cc16", "#10b981", "#06b6d4", "#0ea5e9", "#3b82f6", "#6366f1", "#8b5cf6", "#d946ef", "#f43f5e",
  "#be123c", "#b91c1c", "#c2410c", "#a16207", "#4d7c0f", "#15803d", "#0f766e", "#0369a1", "#1d4ed8", "#4338ca", "#6d28d9", "#a21caf"
];

export const TOTAL_WEEKS = 38;
