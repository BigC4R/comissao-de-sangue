import { CHAR_PAL as C } from "../palette";
import type { CharSpec } from "./chibi";

// Variações da base chibi: só cabelo, roupa e paleta mudam.
export const JORDAN: CharSpec = {
  id: "jordan", name: "JORDAN", skin: C.skinMid, hair: C.hairGray, hairStyle: "short",
  top: "#4a4a2f", bottom: "#3b3e42", shoes: "#17181c", glove: "#17181c", beard: C.hairGray, knife: true,
};

export const CHARACTERS: CharSpec[] = [
  JORDAN,
  { id: "esposa", name: "ESPOSA", skin: C.skinMid, hair: C.hairBrown, hairStyle: "long",
    top: C.pink, bottom: C.navy, shoes: C.outline, blush: true },
  { id: "filho", name: "FILHO", skin: C.skinMid, hair: C.hairBlack, hairStyle: "spiky",
    top: C.green, bottom: C.jeans, shoes: C.red, kid: true },
  { id: "filha", name: "FILHA", skin: C.skinMid, hair: C.hairBrown, hairStyle: "bun",
    top: C.yellow, bottom: C.pink, shoes: C.white, kid: true, blush: true },
  { id: "dono", name: "DONO DO AÇOUGUE", skin: C.skinLight, hair: C.hairGray, hairStyle: "bald",
    top: C.red, bottom: C.brown, shoes: C.outline, apron: C.white, beard: C.hairGray },
  { id: "wendell", name: "WENDELL", skin: C.skinDark, hair: C.hairBlack, hairStyle: "curly",
    top: C.yellow, bottom: C.gray, shoes: C.white },
  { id: "seita", name: "MEMBRO DA SEITA", skin: C.skinMid, hair: C.hairBlack, hairStyle: "short",
    top: C.robe, bottom: C.robe, shoes: C.outline, hood: C.robeDark },
  { id: "vitima1", name: "VÍTIMA", skin: C.skinLight, hair: C.hairBlond, hairStyle: "long",
    top: C.white, bottom: C.gray, shoes: C.brown },
  { id: "vitima2", name: "VÍTIMA 2", skin: C.skinDark, hair: C.hairRed, hairStyle: "short",
    top: C.gray, bottom: C.jeans, shoes: C.outline },
  { id: "policial", name: "POLICIAL", skin: C.skinMid, hair: C.hairBlack, hairStyle: "short",
    top: C.navy, bottom: C.navy, shoes: C.outline, cap: C.navy, badge: true },
  { id: "policiala", name: "POLICIAL 2", skin: C.skinLight, hair: C.hairBrown, hairStyle: "bun",
    top: C.navy, bottom: C.navy, shoes: C.outline, cap: C.navy, badge: true },
  { id: "benicio", name: "IRMÃO BENÍCIO", skin: C.skinDark, hair: C.hairGray, hairStyle: "bald", top: C.robe, bottom: C.robe, shoes: C.outline, hood: C.robeDark, beard: C.hairGray },
  { id: "professora", name: "PROFESSORA", skin: C.skinLight, hair: C.hairBrown, hairStyle: "long", top: C.white, bottom: C.navy, shoes: C.outline },
];
