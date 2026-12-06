export type MapId = "bom-jesus" | "ufv" | "santa-rita" | "fundao" | "santo-antonio" | "cenac" | "onibus";
export type Mission = { title: string; map: MapId; objective: string; contact: string; reward: number; dialogue?: string; };
export const MAIN_MISSIONS: Mission[] = [
  { title: "Meta do Mês", map: "bom-jesus", objective: "Converse com Seu Osvaldo no açougue e aceite a meta do mês.", contact: "Seu Osvaldo", reward: 1200, dialogue: "Seu Osvaldo: A meta subiu. Preciso de entregas discretas e clientes novos." },
  { title: "Prospecção", map: "ufv", objective: "Encontre a professora Sônia na UFV e apresente o catálogo.", contact: "Profª Sônia", reward: 900, dialogue: "Sônia: Recebi seu catálogo. Quero entender a proposta antes de fechar." },
  { title: "Cliente Misterioso", map: "fundao", objective: "Vá ao Fundão e confirme o pedido da seita.", contact: "Tchaco", reward: 1800, dialogue: "Tchaco: O pessoal do Fundão quer manter o pedido. Confirme a quantidade." },
  { title: "Entrega Expressa", map: "onibus", objective: "Leve o pacote lacrado até o ponto de ônibus.", contact: "Tião", reward: 700, dialogue: "Tião: O ônibus sai logo. Leve o pacote fechado e pegue o comprovante." },
  { title: "Boca a Boca", map: "santa-rita", objective: "Converse com Dona Fia sobre a encomenda.", contact: "Dona Fia", reward: 850, dialogue: "Dona Fia: Se o serviço for bom, eu indico você para o bairro inteiro." },
  { title: "Negociação Difícil", map: "ufv", objective: "Encontre Bia e escolha como responder à proposta.", contact: "Bia", reward: 1100, dialogue: "Bia: Sua oferta não me convenceu. O que você tem para negociar?" },
  { title: "Novo Parceiro", map: "cenac", objective: "Converse com Wendell no Cenac.", contact: "Wendell", reward: 1500, dialogue: "Wendell: Podemos crescer juntos. Só não espere que eu siga suas regras." },
  { title: "Bateu a Meta", map: "bom-jesus", objective: "Volte ao açougue e preste contas a Seu Osvaldo.", contact: "Seu Osvaldo", reward: 2000, dialogue: "Seu Osvaldo: Você bateu a meta. Agora quero saber até onde pretende ir." },
  { title: "Concorrência Desleal", map: "santa-rita", objective: "Investigue os boatos sobre o concorrente.", contact: "Betão", reward: 1300, dialogue: "Betão: Tem gente falando do seu negócio. Descubra quem espalhou o boato." },
  { title: "Fechamento de Contrato", map: "fundao", objective: "Encontre Medeiros e decida o rumo do negócio.", contact: "Sr. Medeiros", reward: 2500, dialogue: "Medeiros: Esta decisão define o futuro do negócio. Pense bem antes de responder." }
];
export const SIDE_MISSIONS: Mission[] = [
  { title: "Promoção do Dia", map: "bom-jesus", objective: "Ajude Seu Zé com um pedido atrasado.", contact: "Seu Zé", reward: 250, dialogue: "Seu Zé: Meu pedido atrasou. Ajude a organizar a entrega de hoje." },
  { title: "Cobrança", map: "santa-rita", objective: "Converse com Betão sobre a dívida.", contact: "Betão", reward: 350, dialogue: "Betão: A dívida continua aberta. Vamos resolver isso sem chamar atenção." },
  { title: "Pedido em Escala", map: "fundao", objective: "Confirme a quantidade com Tchaco.", contact: "Tchaco", reward: 500, dialogue: "Tchaco: A seita aumentou o pedido. Confirme o volume com cuidado." },
  { title: "Reunião de Pais", map: "ufv", objective: "Atenda à mensagem da escola de Davi e Alice.", contact: "Marlene", reward: 200, dialogue: "Marlene: A escola quer conversar com a família. Não deixe para depois." },
  { title: "Sabotar Concorrente", map: "santa-rita", objective: "Investigue a banca concorrente sem chamar atenção.", contact: "Dona Fia", reward: 450, dialogue: "Dona Fia: A banca concorrente está atraindo clientes. Investigue sem confusão." },
  { title: "Fiscalização", map: "bom-jesus", objective: "Responda à visita da delegada Helena Prado.", contact: "Delegada Helena", reward: 600, dialogue: "Delegada Helena: Preciso esclarecer algumas inconsistências nas entregas." }
];
export const MAPS: Record<MapId, {name:string; sceneryId:string; next:MapId}> = {
  "bom-jesus": {name:"BJ • AÇOUGUE / CALABOUÇO", sceneryId:"bom-jesus", next:"santo-antonio"},
  "ufv": {name:"UFV", sceneryId:"ufv", next:"cenac"},
  "santa-rita": {name:"SANTA RITA", sceneryId:"santa-rita", next:"ufv"},
  "fundao": {name:"FUNDÃO", sceneryId:"fundao", next:"santa-rita"},
  "santo-antonio": {name:"SANTO ANTÔNIO • CANTINHO DO CÉU", sceneryId:"santo-antonio", next:"bom-jesus"},
  "cenac": {name:"CENAC", sceneryId:"ufv", next:"ufv"},
  "onibus": {name:"ÔNIBUS", sceneryId:"santa-rita", next:"santa-rita"},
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
  try { const value = localStorage.getItem(KEY); if (!value) return null; const parsed = JSON.parse(value) as CampaignSave; return parsed.version === 1 ? parsed : null; } catch { return null; }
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
  state.money += mission.reward; state.suspicion=Math.min(100,state.suspicion+(choice==="discreto"?2:8));
  if(choice==="família") state.family=Math.min(100,state.family+4);
  state.mainIndex++;
  state.timeOfDay = state.mainIndex % 2 === 0 ? "dia" : "noite";

  saveCampaign(state);
}
export function finishSideMission(state: CampaignSave, mission: Mission) {
  if(state.completedSide.includes(mission.title)) return;
  state.completedSide.push(mission.title); state.money+=mission.reward; state.suspicion=Math.min(100,state.suspicion+2); saveCampaign(state);
}
