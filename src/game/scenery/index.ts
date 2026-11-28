import { bomJesus } from "./bomJesus";
import { fundao } from "./fundao";
import { santaRita } from "./santaRita";
import { santoAntonio } from "./santoAntonio";
import { ufv } from "./ufv";
import type { Scenery } from "./layers";

// Lista de cenários exibidos na galeria; adicione novos arquivos aqui.
export const SCENERIES: Scenery[] = [ufv, santaRita, fundao, santoAntonio, bomJesus];
