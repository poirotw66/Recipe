// The plate contours use a 400 x 400 coordinate system shared by all recipe covers.
const ingredients = [
  "tomato", "egg", "scallion", "onion",
  "broccoli", "beef", "mushroom", "chicken",
  "salmon", "garlic", "rice", "chili",
  "shrimp", "basil", "kimchi", "tuna"
] as const;
type Ingredient = typeof ingredients[number] | "carrot";

function plate(tint: string, pieces: Ingredient[], frame: string, outline: string) {
  return { tint, pieces: pieces.map(piece => piece === "carrot" ? piece : ingredients.indexOf(piece)), frame, outline };
}

export const plates = {
  "tomato-egg-rice": plate("#ffda21", ["tomato","egg","scallion","rice"], "84 150 290 198",
    "M85 229C85 186 149 152 226 152S372 187 372 231C372 251 358 272 346 287C327 317 299 331 275 336Q228 356 180 337C138 325 118 298 100 267Q85 247 85 229Z"),
  "scallion-egg-rice": plate("#ffad4b", ["egg","scallion","rice","scallion"], "31 86 369 275",
    "M33 210C33 155 109 105 222 111L208 94Q206 90 211 91L240 111L216 90Q215 86 220 88L256 115Q350 133 368 193L400 220V244L370 219L365 236L394 260Q396 271 384 272L360 248C334 301 302 357 205 359Q94 357 45 251Q33 229 33 210Z"),
  "onion-egg-rice-bowl": plate("#ff98ac", ["onion","egg","scallion","rice"], "34 110 333 258",
    "M36 210C36 153 111 112 201 112S365 155 365 208Q365 235 347 260Q314 326 261 345Q206 388 142 345Q83 325 49 250Q36 229 36 210Z"),
  "canned-tuna-rice-bowl": plate("#73e1d3", ["tuna","egg","rice","egg"], "88 125 227 185",
    "M90 191C90 155 139 127 200 127S313 155 313 191Q306 257 249 287Q240 307 202 307Q166 307 154 287Q99 260 90 191Z"),
  "quick-kimchi-fried-rice": plate("#ff885c", ["kimchi","egg","scallion","rice"], "30 109 343 236",
    "M31 222C31 161 107 111 202 111S372 161 372 222C372 289 296 341 202 341S31 290 31 222Z"),
  "beef-broccoli-stirfry": plate("#aadb58", ["broccoli","beef","garlic","broccoli"], "20 85 347 251",
    "M22 208C22 141 97 87 193 87S365 141 365 208C365 278 289 334 193 334S22 278 22 208Z"),
  "mushroom-beef-rice-bowl": plate("#ffbb75", ["mushroom","beef","scallion","rice"], "41 79 328 265",
    "M43 187C43 127 114 80 204 80S367 127 367 187Q366 218 340 252Q308 304 265 321Q252 343 204 342Q162 342 138 323Q94 302 60 238Q43 212 43 187Z"),
  "garlic-mushroom-chicken": plate("#ffc143", ["mushroom","chicken","garlic","scallion"], "4 93 392 238",
    "M0 0H400V400H0Z"),
  "carrot-chicken-rice-bowl": plate("#ff995a", ["chicken","carrot","rice","carrot"], "58 102 262 201",
    "M60 182C60 139 118 104 190 104S318 139 318 182Q310 243 245 286Q189 317 133 286Q69 249 60 182Z"),
  "air-fryer-salmon-broccoli": plate("#ff967b", ["salmon","broccoli","salmon","broccoli"], "69 131 288 185",
    "M71 215C71 170 134 132 212 132S355 170 355 215C355 269 292 313 212 313S71 270 71 215Z"),
  "pesto-chicken-pasta": plate("#b3ea62", ["basil","chicken","garlic","basil"], "19 100 337 231",
    "M21 210C21 150 95 102 187 102S354 150 354 210C354 278 280 328 187 328S21 278 21 210Z"),
  "garlic-cream-shrimp-pasta": plate("#ffac9a", ["shrimp","garlic","shrimp","garlic"], "27 120 352 235",
    "M29 229Q29 197 61 177L30 136Q27 129 37 124Q45 120 50 129L72 170Q124 141 203 141C301 141 377 180 377 229Q376 267 330 310Q281 354 202 353Q113 354 65 297Q29 257 29 229Z")
};

// x, y and size are percentages of the scene. The last value selects one of the dish's ingredients.
export const scatter = [
  [16,24,19,-18,0],[73,14,16,28,1],[48,8,9,48,2],[93,42,12,105,0],
  [31,12,6,-48,3],[58,27,7,68,2],[5,52,8,-38,1],[83,30,5,-35,3],
  [27,38,5,86,2],[91,73,9,35,2],[17,85,6,30,3],[41,24,4,24,3],
  [65,4,4,-65,2],[8,8,4,25,2],[96,18,4,-12,3]
];

export function sprite(index:number | string) {
  if (typeof index === "string") return "url(/pantry/"+index+".webp) center / contain no-repeat";
  return "var(--atlas) " + (index % 4) * 100 / 3 + "% " + Math.floor(index / 4) * 100 / 3 + "% / 400% 400% no-repeat";
}
