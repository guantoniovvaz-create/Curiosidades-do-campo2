// Desfoque de lente DESLIGADO nos vídeos novos (dono, 28/12/2026): ele levava cerca de metade do tempo de render.
// Só os vídeos já publicados desta lista continuam com ele, para um conserto sair igual ao que está no ar.
// Quem copia um destes modelos não precisa fazer nada: composição com nome novo já sai sem desfoque.
const COM_DESFOQUE = new Set(["ViralMoringa", "ViralManga3", "MundoSaci", "MundoCurupira", "Trinador"]);
export const comDesfoque = (composicao: string) => COM_DESFOQUE.has(composicao);
