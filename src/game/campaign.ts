import { GAME_H, GAME_W } from "./config";

export type MapId = "bom-jesus" | "ufv" | "santa-rita" | "fundao" | "santo-antonio" | "cenac" | "onibus" | "centro" | "quatro-pilastras";
export type Mission = { title: string; map: MapId; objective: string; contact: string; reward: number; dialogue?: string; responseOptions?: string[]; };
export const MAIN_MISSIONS: Mission[] = [
  { title: "Meta do Mês", map: "bom-jesus", objective: "Converse com Seu Osvaldo no açougue e aceite a meta do mês.", contact: "Seu Osvaldo", reward: 1200, dialogue: "Seu Osvaldo: A meta subiu. Preciso de entregas discretas e clientes novos.", responseOptions: ["ACEITAR A META","PEDIR MAIS PRAZO","NEGOCIAR O REPASSE"] },
  { title: "Prospecção", map: "ufv", objective: "Encontre a professora Sônia na UFV e apresente o catálogo.", contact: "Profª Sônia", reward: 900, dialogue: "Sônia: Recebi seu catálogo. Quero entender a proposta antes de fechar.", responseOptions: ["APRESENTAR O CATÁLOGO","OFERECER UMA AMOSTRA","FALAR DA QUALIDADE"] },
  { title: "Cliente Misterioso", map: "fundao", objective: "Vá ao Fundão e confirme o pedido da seita.", contact: "Tchaco", reward: 1800, dialogue: "Tchaco: O pessoal do Fundão quer manter o pedido. Confirme a quantidade.", responseOptions: ["CONFIRMAR O PEDIDO","NEGOCIAR A QUANTIDADE","PEDIR UM ADIANTAMENTO"] },
  { title: "Entrega Expressa", map: "onibus", objective: "Leve o pacote lacrado até o ponto de ônibus.", contact: "Tião", reward: 700, dialogue: "Tião: O ônibus sai logo. Leve o pacote fechado e pegue o comprovante.", responseOptions: ["EMBARCAR AGORA","ESPERAR OUTRO ÔNIBUS","PEDIR COMPROVANTE"] },
  { title: "Boca a Boca", map: "santa-rita", objective: "Converse com Dona Fia sobre a encomenda.", contact: "Dona Fia", reward: 850, dialogue: "Dona Fia: Se o serviço for bom, eu indico você para o bairro inteiro.", responseOptions: ["PEDIR INDICAÇÕES","OFERECER DESCONTO","FALAR SOBRE O BAIRRO"] },
  { title: "Negociação Difícil", map: "ufv", objective: "Encontre Bia e escolha como responder à proposta.", contact: "Bia", reward: 1100, dialogue: "Bia: Sua oferta não me convenceu. O que você tem para negociar?", responseOptions: ["REDUZIR O PREÇO","OFERECER UM PACOTE","ENCERRAR A NEGOCIAÇÃO"] },
  { title: "Novo Parceiro", map: "cenac", objective: "Converse com Wendell no Cenac.", contact: "Wendell", reward: 1500, dialogue: "Wendell: Podemos crescer juntos. Só não espere que eu siga suas regras.", responseOptions: ["ACEITAR A PARCERIA","EXIGIR GARANTIAS","DESCONFIAR DE WENDELL"] },
  { title: "Bateu a Meta", map: "bom-jesus", objective: "Volte ao açougue e preste contas a Seu Osvaldo.", contact: "Seu Osvaldo", reward: 2000, dialogue: "Seu Osvaldo: Você bateu a meta. Agora quero saber até onde pretende ir.", responseOptions: ["MOSTRAR OS RESULTADOS","PEDIR MAIS TEMPO","EXPANDIR AS VENDAS"] },
  { title: "Concorrência Desleal", map: "santa-rita", objective: "Investigue os boatos sobre o concorrente.", contact: "Betão", reward: 1300, dialogue: "Betão: Tem gente falando do seu negócio. Descubra quem espalhou o boato.", responseOptions: ["INVESTIGAR O BOATO","CONFRONTAR BETÃO","EVITAR EXPOSIÇÃO"] },
  { title: "Fechamento de Contrato", map: "fundao", objective: "Encontre Medeiros e decida o rumo do negócio.", contact: "Sr. Medeiros", reward: 2500, dialogue: "Medeiros: Esta decisão define o futuro do negócio. Pense bem antes de responder.", responseOptions: ["FECHAR O CONTRATO","ADIAR A DECISÃO","RECUSAR A PROPOSTA"] }
];
export const SIDE_MISSIONS: Mission[] = [
  { title: "Promoção do Dia", map: "bom-jesus", objective: "Ajude Seu Zé com um pedido atrasado.", contact: "Seu Zé", reward: 250, dialogue: "Seu Zé: Meu pedido atrasou. Ajude a organizar a entrega de hoje.", responseOptions: ["ORGANIZAR A ENTREGA","PEDIR AJUDA","NEGOCIAR O HORÁRIO"] },
  { title: "Cobrança", map: "santa-rita", objective: "Converse com Betão sobre a dívida.", contact: "Betão", reward: 350, dialogue: "Betão: A dívida continua aberta. Vamos resolver isso sem chamar atenção.", responseOptions: ["PAGAR A DÍVIDA","PEDIR PRAZO","NEGOCIAR PARCELAS"] },
  { title: "Pedido em Escala", map: "fundao", objective: "Confirme a quantidade com Tchaco.", contact: "Tchaco", reward: 500, dialogue: "Tchaco: A seita aumentou o pedido. Confirme o volume com cuidado.", responseOptions: ["CONFIRMAR A QUANTIDADE","REDUZIR O PEDIDO","NEGOCIAR O PREÇO"] },
  { title: "Reunião de Pais", map: "ufv", objective: "Atenda à mensagem da escola de Davi e Alice.", contact: "Marlene", reward: 200, dialogue: "Marlene: A escola quer conversar com a família. Não deixe para depois.", responseOptions: ["OUVIR MARLENE","PRIORIZAR A FAMÍLIA","PEDIR OUTRO HORÁRIO"] },
  { title: "Sabotar Concorrente", map: "santa-rita", objective: "Investigue a banca concorrente sem chamar atenção.", contact: "Dona Fia", reward: 450, dialogue: "Dona Fia: A banca concorrente está atraindo clientes. Investigue sem confusão.", responseOptions: ["OBSERVAR A BANCA","CONVERSAR COM DONA FIA","EVITAR CONFRONTO"] },
  { title: "Fiscalização", map: "bom-jesus", objective: "Responda à visita da delegada Helena Prado.", contact: "Delegada Helena", reward: 600, dialogue: "Delegada Helena: Preciso esclarecer algumas inconsistências nas entregas.", responseOptions: ["RESPONDER À DELEGADA","APRESENTAR OS REGISTROS","PEDIR MAIS PRAZO"] }
];
export const MAPS: Record<MapId, {name:string; sceneryId:string; next:MapId}> = {
  "bom-jesus": {name:"BJ • AÇOUGUE / CALABOUÇO", sceneryId:"bom-jesus", next:"santo-antonio"},
  "ufv": {name:"UFV", sceneryId:"ufv", next:"cenac"},
  "santa-rita": {name:"SANTA RITA", sceneryId:"santa-rita", next:"ufv"},
  "fundao": {name:"FUNDÃO", sceneryId:"fundao", next:"santa-rita"},
  "santo-antonio": {name:"SANTO ANTÔNIO • CANTINHO DO CÉU", sceneryId:"santo-antonio", next:"bom-jesus"},
  "cenac": {name:"CENAC", sceneryId:"ufv", next:"ufv"},
  "onibus": {name:"ÔNIBUS", sceneryId:"santa-rita", next:"santa-rita"},
  "centro": {name:"CENTRO • PRAÇA SILVIANO BRANDÃO", sceneryId:"santa-rita", next:"santa-rita"},
  "quatro-pilastras": {name:"UFV • QUATRO PILASTRAS E LAGOA", sceneryId:"ufv", next:"ufv"},
};
export type CampaignSave = {
  version: 1; started: boolean; mainIndex: number; introDone: boolean; map: MapId;
  money: number; suspicion: number; family: number; completedSide: string[];
  completedMain: string[]; choices: Record<string,string>; inventory: string[];
  contacts: string[]; messages: string[]; x: number; y: number; timeOfDay: "manha"|"dia"|"fim-de-tarde"|"anoitecer"|"noite"|"madrugada";
};
const KEY = "comissao-de-sangue-save-v1";
export function freshSave(): CampaignSave {
  return {version:1, started:true, mainIndex:-1, introDone:false, map:"bom-jesus", money:10000, suspicion:0, family:100, completedSide:[], completedMain:[], choices:{}, inventory:[], contacts:["Seu Osvaldo","Marlene"], messages:["Seu Osvaldo: Hoje precisamos conversar sobre as entregas."], x:113,y:101,timeOfDay:"noite"};
}
export function loadSave(): CampaignSave | null {
  try {
    const value = localStorage.getItem(KEY);
    if (!value || value.length > 50000) return null;
    const parsed = JSON.parse(value) as Partial<CampaignSave>;
    if (!parsed || typeof parsed !== "object" || parsed.version !== 1) return null;
    const defaults = freshSave();
    const map = typeof parsed.map === "string" && Object.prototype.hasOwnProperty.call(MAPS, parsed.map) ? parsed.map as MapId : defaults.map;
    const times = ["manha", "dia", "fim-de-tarde", "anoitecer", "noite", "madrugada"] as const;
    const timeOfDay = times.includes(parsed.timeOfDay as typeof times[number]) ? parsed.timeOfDay as CampaignSave["timeOfDay"] : defaults.timeOfDay;
    const cleanList = (items: unknown, maxItems: number, maxLength: number, allowed?: Set<string>) => {
      if (!Array.isArray(items)) return [];
      const cleaned = items.filter((item): item is string =>
        typeof item === "string" && item.trim().length > 0 && (!allowed || allowed.has(item)),
      ).map((item) => item.slice(0, maxLength));
      return Array.from(new Set(cleaned)).slice(0, maxItems);
    };
    const allowedMain = new Set(MAIN_MISSIONS.map((mission) => mission.title));
    const allowedSide = new Set(SIDE_MISSIONS.map((mission) => mission.title));
    const completedMain = cleanList(parsed.completedMain, MAIN_MISSIONS.length, 100, allowedMain);
    const completedSide = cleanList(parsed.completedSide, SIDE_MISSIONS.length, 100, allowedSide);
    const contacts = cleanList(parsed.contacts, 64, 60);
    const messages = cleanList(parsed.messages, 100, 240);
    const inventory = cleanList(parsed.inventory, 32, 64);
    const allowedChoices = new Set([...allowedMain, ...allowedSide]);
    const choices = parsed.choices && typeof parsed.choices === "object" && !Array.isArray(parsed.choices)
      ? Object.fromEntries(Object.entries(parsed.choices)
          .filter((entry): entry is [string, string] => allowedChoices.has(entry[0]) && typeof entry[1] === "string")
          .slice(0, MAIN_MISSIONS.length + SIDE_MISSIONS.length)
          .map(([key, choice]) => [key, choice.slice(0, 120)]))
      : {};
    const numeric = (value: unknown, fallback: number) => typeof value === "number" && Number.isFinite(value) ? value : fallback;
    return {
      ...defaults,
      ...parsed,
      version: 1,
      started: typeof parsed.started === "boolean" ? parsed.started : defaults.started,
      introDone: typeof parsed.introDone === "boolean" ? parsed.introDone : defaults.introDone,
      map,
      mainIndex: Math.max(-1, Math.min(MAIN_MISSIONS.length, Math.trunc(numeric(parsed.mainIndex, defaults.mainIndex)))),
      completedSide,
      completedMain,
      choices,
      inventory,
      contacts,
      messages,
      money: Math.max(0, Math.min(1_000_000_000, numeric(parsed.money, defaults.money))),
      suspicion: Math.max(0, Math.min(100, numeric(parsed.suspicion, defaults.suspicion))),
      family: Math.max(0, Math.min(100, numeric(parsed.family, defaults.family))),
      x: Math.max(0, Math.min(GAME_W * 3 - 16, numeric(parsed.x, defaults.x))),
      y: Math.max(98, Math.min(GAME_H - 16, numeric(parsed.y, defaults.y))),
      timeOfDay,
    };
  } catch {
    return null;
  }
}
export function saveCampaign(state: CampaignSave) { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* armazenamento indisponível */ } }
export function resetCampaign() { const state=freshSave(); saveCampaign(state); return state; }
export function missionNow(state: CampaignSave) {
  if (!state.introDone) return {title:"Amostra Grátis", map:"santo-antonio" as MapId, objective:"Siga o rastro até Santo Antônio e encontre Neide.", contact:"Neide", reward:0};
  if (state.completedMain.length >= MAIN_MISSIONS.length) return null;
  return MAIN_MISSIONS[state.mainIndex] ?? null;
}
export function finishMainMission(state: CampaignSave, choice: string) {
  const mission=MAIN_MISSIONS[state.mainIndex]; if (!mission) return;
  state.choices[mission.title]=choice; state.completedMain.push(mission.title);
  state.money += mission.reward; state.suspicion=Math.min(100,state.suspicion+( /EVITAR|ADIAR|APRESENTAR|OUVIR|PEDIR MAIS PRAZO/.test(choice.toUpperCase())?2:8));
  if(/FAMÍLIA|HORÁRIO/.test(choice.toUpperCase())) state.family=Math.min(100,state.family+4);
  state.mainIndex++;
  state.timeOfDay = state.mainIndex % 2 === 0 ? "dia" : "noite";

  saveCampaign(state);
}
export function finishSideMission(state: CampaignSave, mission: Mission) {
  if(state.completedSide.includes(mission.title)) return;
  state.completedSide.push(mission.title); state.money+=mission.reward; state.suspicion=Math.min(100,state.suspicion+2); saveCampaign(state);
}
