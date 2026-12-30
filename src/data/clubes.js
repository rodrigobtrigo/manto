// Lista interna de clubes e seleções: [nome, país, cor principal, cor secundária, padrão, tipo ("s" = seleção), apelidos]
// Serve para autocompletar, preencher o país e dar cores/padrão iniciais da camisa titular.
// A IA ou a foto podem refinar depois.
const RAW = [
  // Brasil
  ["Flamengo", "Brasil", "#C8102E", "#111111", "aros"],
  ["Fluminense", "Brasil", "#7B1E3A", "#1F7A3E", "listras"],
  ["Vasco da Gama", "Brasil", "#111111", "#FFFFFF", "faixa", "c", ["vasco"]],
  ["Botafogo", "Brasil", "#111111", "#FFFFFF", "listras"],
  ["Corinthians", "Brasil", "#FFFFFF", "#111111", "lisa"],
  ["Palmeiras", "Brasil", "#0B7A3B", "#FFFFFF", "lisa"],
  ["São Paulo", "Brasil", "#FFFFFF", "#E5352B", "aros"],
  ["Santos", "Brasil", "#FFFFFF", "#111111", "lisa"],
  ["Grêmio", "Brasil", "#3B7DD8", "#111111", "listras"],
  ["Internacional", "Brasil", "#D2102E", "#FFFFFF", "lisa"],
  ["Cruzeiro", "Brasil", "#1E4FA3", "#FFFFFF", "lisa"],
  ["Atlético Mineiro", "Brasil", "#111111", "#FFFFFF", "listras", "c", ["atletico mg", "galo"]],
  ["Bahia", "Brasil", "#1F4EA3", "#D2102E", "aros"],
  ["Vitória", "Brasil", "#D2102E", "#111111", "aros"],
  ["Fortaleza", "Brasil", "#1F4EA3", "#D2102E", "aros"],
  ["Ceará", "Brasil", "#111111", "#FFFFFF", "listras"],
  ["Sport Recife", "Brasil", "#D2102E", "#111111", "aros", "c", ["sport"]],
  ["Athletico Paranaense", "Brasil", "#D2102E", "#111111", "listras", "c", ["athletico pr", "furacao"]],
  ["Coritiba", "Brasil", "#0B7A3B", "#FFFFFF", "lisa"],
  ["Goiás", "Brasil", "#0B7A3B", "#FFFFFF", "lisa"],
  ["Red Bull Bragantino", "Brasil", "#FFFFFF", "#D2102E", "lisa", "c", ["bragantino"]],
  ["Juventude", "Brasil", "#0B7A3B", "#FFFFFF", "listras"],
  ["Chapecoense", "Brasil", "#0B7A3B", "#FFFFFF", "lisa"],
  ["Ponte Preta", "Brasil", "#111111", "#FFFFFF", "listras"],
  ["Guarani", "Brasil", "#0B7A3B", "#FFFFFF", "lisa"],
  ["Remo", "Brasil", "#1F4EA3", "#FFFFFF", "lisa"],
  ["Paysandu", "Brasil", "#1F8FD0", "#FFFFFF", "lisa"],
  // Seleções
  ["Brasil", "Brasil", "#F2C230", "#0B7A3B", "lisa", "s", ["selecao brasileira", "canarinho"]],
  ["Argentina", "Argentina", "#75AADB", "#FFFFFF", "listras", "s"],
  ["Uruguai", "Uruguai", "#5BA3DC", "#111111", "lisa", "s"],
  ["Chile", "Chile", "#D52B1E", "#1F4EA3", "lisa", "s"],
  ["Colômbia", "Colômbia", "#F2C230", "#1F4EA3", "lisa", "s"],
  ["Paraguai", "Paraguai", "#D52B1E", "#FFFFFF", "listras", "s"],
  ["Peru", "Peru", "#FFFFFF", "#D52B1E", "faixa", "s"],
  ["Equador", "Equador", "#F2C230", "#1F4EA3", "lisa", "s"],
  ["Bolívia", "Bolívia", "#0B7A3B", "#D52B1E", "lisa", "s"],
  ["Venezuela", "Venezuela", "#7B1E3A", "#F2C230", "lisa", "s"],
  ["México", "México", "#0B7A3B", "#D52B1E", "lisa", "s"],
  ["Estados Unidos", "Estados Unidos", "#FFFFFF", "#1F3A8A", "lisa", "s", ["eua", "usa"]],
  ["Canadá", "Canadá", "#D52B1E", "#FFFFFF", "lisa", "s"],
  ["Costa Rica", "Costa Rica", "#D52B1E", "#1F4EA3", "lisa", "s"],
  ["Panamá", "Panamá", "#D52B1E", "#1F4EA3", "lisa", "s"],
  ["Jamaica", "Jamaica", "#F2C230", "#0B7A3B", "lisa", "s"],
  ["Japão", "Japão", "#1F4EA3", "#FFFFFF", "lisa", "s"],
  ["Coreia do Sul", "Coreia do Sul", "#D52B1E", "#111111", "lisa", "s"],
  ["Austrália", "Austrália", "#F2C230", "#0B7A3B", "lisa", "s"],
  ["Irã", "Irã", "#FFFFFF", "#D52B1E", "lisa", "s"],
  ["Arábia Saudita", "Arábia Saudita", "#0B7A3B", "#FFFFFF", "lisa", "s"],
  ["Marrocos", "Marrocos", "#C1272D", "#0B7A3B", "lisa", "s"],
  ["Senegal", "Senegal", "#FFFFFF", "#0B7A3B", "lisa", "s"],
  ["Nigéria", "Nigéria", "#0B7A3B", "#FFFFFF", "lisa", "s"],
  ["Gana", "Gana", "#FFFFFF", "#F2C230", "lisa", "s"],
  ["Camarões", "Camarões", "#0B7A3B", "#D52B1E", "lisa", "s"],
  ["Egito", "Egito", "#D52B1E", "#111111", "lisa", "s"],
  ["Tunísia", "Tunísia", "#D52B1E", "#FFFFFF", "lisa", "s"],
  ["Argélia", "Argélia", "#FFFFFF", "#0B7A3B", "lisa", "s"],
  ["Costa do Marfim", "Costa do Marfim", "#F77F00", "#FFFFFF", "lisa", "s"],
  ["África do Sul", "África do Sul", "#F2C230", "#0B7A3B", "lisa", "s"],
  ["Alemanha", "Alemanha", "#FFFFFF", "#111111", "lisa", "s"],
  ["França", "França", "#1F3A8A", "#FFFFFF", "lisa", "s"],
  ["Itália", "Itália", "#1F5FBF", "#FFFFFF", "lisa", "s"],
  ["Espanha", "Espanha", "#D52B1E", "#F2C230", "lisa", "s"],
  ["Portugal", "Portugal", "#9B1C2E", "#0B7A3B", "lisa", "s"],
  ["Inglaterra", "Inglaterra", "#FFFFFF", "#1F3A8A", "lisa", "s"],
  ["Holanda", "Holanda", "#F77F00", "#111111", "lisa", "s", ["paises baixos"]],
  ["Bélgica", "Bélgica", "#D52B1E", "#F2C230", "lisa", "s"],
  ["Croácia", "Croácia", "#FFFFFF", "#D52B1E", "listras", "s"],
  ["Suíça", "Suíça", "#D52B1E", "#FFFFFF", "lisa", "s"],
  ["Dinamarca", "Dinamarca", "#D52B1E", "#FFFFFF", "lisa", "s"],
  ["Suécia", "Suécia", "#F2C230", "#1F5FBF", "lisa", "s"],
  ["Polônia", "Polônia", "#FFFFFF", "#D52B1E", "lisa", "s"],
  ["Escócia", "Escócia", "#1F3A8A", "#FFFFFF", "lisa", "s"],
  ["País de Gales", "País de Gales", "#D52B1E", "#0B7A3B", "lisa", "s"],
  ["Irlanda", "Irlanda", "#0B7A3B", "#FFFFFF", "lisa", "s"],
  ["Sérvia", "Sérvia", "#D52B1E", "#1F3A8A", "lisa", "s"],
  ["Turquia", "Turquia", "#D52B1E", "#FFFFFF", "lisa", "s"],
  ["Rússia", "Rússia", "#D52B1E", "#FFFFFF", "lisa", "s"],
  ["Ucrânia", "Ucrânia", "#F2C230", "#1F5FBF", "lisa", "s"],
  ["Grécia", "Grécia", "#1F5FBF", "#FFFFFF", "lisa", "s"],
  ["Noruega", "Noruega", "#D52B1E", "#1F3A8A", "lisa", "s"],
  ["Áustria", "Áustria", "#D52B1E", "#FFFFFF", "lisa", "s"],
  ["República Tcheca", "República Tcheca", "#D52B1E", "#1F3A8A", "lisa", "s", ["tchequia"]],
  ["Romênia", "Romênia", "#F2C230", "#D52B1E", "lisa", "s"],
  // Espanha
  ["Real Madrid", "Espanha", "#FFFFFF", "#1F3A8A", "lisa"],
  ["Barcelona", "Espanha", "#A50044", "#1F3A8A", "listras", "c", ["barca", "fc barcelona"]],
  ["Atlético de Madrid", "Espanha", "#D52B1E", "#FFFFFF", "listras", "c", ["atletico madrid"]],
  ["Sevilla", "Espanha", "#FFFFFF", "#D52B1E", "lisa"],
  ["Valencia", "Espanha", "#FFFFFF", "#111111", "lisa"],
  ["Athletic Bilbao", "Espanha", "#D52B1E", "#FFFFFF", "listras", "c", ["athletic club"]],
  ["Real Sociedad", "Espanha", "#1F5FBF", "#FFFFFF", "listras"],
  ["Villarreal", "Espanha", "#F2C230", "#1F3A8A", "lisa"],
  ["CA Osasuna", "Espanha", "#C8102E", "#0D1410", "listras", "c", ["osasuna"]],
  ["Real Betis", "Espanha", "#0B7A3B", "#FFFFFF", "listras", "c", ["betis"]],
  // Inglaterra
  ["Manchester United", "Inglaterra", "#D52B1E", "#FFFFFF", "lisa"],
  ["Manchester City", "Inglaterra", "#6CABDD", "#FFFFFF", "lisa"],
  ["Liverpool", "Inglaterra", "#C8102E", "#FFFFFF", "lisa"],
  ["Arsenal", "Inglaterra", "#D52B1E", "#FFFFFF", "lisa"],
  ["Chelsea", "Inglaterra", "#1F3A8A", "#FFFFFF", "lisa"],
  ["Tottenham", "Inglaterra", "#FFFFFF", "#1F3A8A", "lisa"],
  ["Newcastle United", "Inglaterra", "#111111", "#FFFFFF", "listras", "c", ["newcastle"]],
  ["West Ham", "Inglaterra", "#7A263A", "#7DB7E8", "lisa"],
  ["Aston Villa", "Inglaterra", "#7A263A", "#7DB7E8", "lisa"],
  ["Everton", "Inglaterra", "#1F5FBF", "#FFFFFF", "lisa"],
  ["Leeds United", "Inglaterra", "#FFFFFF", "#F2C230", "lisa", "c", ["leeds"]],
  // Itália
  ["Juventus", "Itália", "#FFFFFF", "#111111", "listras"],
  ["Milan", "Itália", "#D52B1E", "#111111", "listras", "c", ["ac milan"]],
  ["Inter de Milão", "Itália", "#1F3A8A", "#111111", "listras", "c", ["inter", "internazionale"]],
  ["Napoli", "Itália", "#6CABDD", "#FFFFFF", "lisa"],
  ["Roma", "Itália", "#8E1F2F", "#F2A900", "lisa"],
  ["Lazio", "Itália", "#8EC5E8", "#FFFFFF", "lisa"],
  ["Fiorentina", "Itália", "#5B2D82", "#FFFFFF", "lisa"],
  ["Atalanta", "Itália", "#1F5FBF", "#111111", "listras"],
  // Alemanha / França / outros
  ["Bayern de Munique", "Alemanha", "#D52B1E", "#1F3A8A", "lisa", "c", ["bayern"]],
  ["Borussia Dortmund", "Alemanha", "#F2C230", "#111111", "lisa", "c", ["dortmund"]],
  ["Bayer Leverkusen", "Alemanha", "#D52B1E", "#111111", "lisa", "c", ["leverkusen"]],
  ["Schalke 04", "Alemanha", "#1F5FBF", "#FFFFFF", "lisa"],
  ["Paris Saint-Germain", "França", "#1F3A8A", "#D52B1E", "central", "c", ["psg", "paris sg"]],
  ["Olympique de Marselha", "França", "#FFFFFF", "#5BC0EB", "lisa", "c", ["marseille", "marselha"]],
  ["Lyon", "França", "#FFFFFF", "#1F3A8A", "lisa"],
  ["Mônaco", "França", "#D52B1E", "#FFFFFF", "metades", "c", ["monaco"]],
  ["Lille", "França", "#D52B1E", "#1F3A8A", "lisa"],
  ["Benfica", "Portugal", "#D52B1E", "#FFFFFF", "lisa"],
  ["Porto", "Portugal", "#1F5FBF", "#FFFFFF", "listras", "c", ["fc porto"]],
  ["Sporting", "Portugal", "#0B7A3B", "#F2C230", "aros", "c", ["sporting cp"]],
  ["Braga", "Portugal", "#D52B1E", "#FFFFFF", "lisa"],
  ["Ajax", "Holanda", "#FFFFFF", "#D52B1E", "central"],
  ["PSV", "Holanda", "#D52B1E", "#FFFFFF", "listras"],
  ["Feyenoord", "Holanda", "#D52B1E", "#FFFFFF", "metades"],
  ["Celtic", "Escócia", "#0B7A3B", "#FFFFFF", "aros"],
  ["Rangers", "Escócia", "#1F3A8A", "#D52B1E", "lisa"],
  ["Galatasaray", "Turquia", "#F2A900", "#D52B1E", "metades"],
  ["Fenerbahçe", "Turquia", "#F2C230", "#1F3A8A", "aros", "c", ["fenerbahce"]],
  ["Besiktas", "Turquia", "#111111", "#FFFFFF", "lisa"],
  // América do Sul e Central
  ["Boca Juniors", "Argentina", "#1F3A8A", "#F2C230", "faixa"],
  ["River Plate", "Argentina", "#FFFFFF", "#D52B1E", "faixa"],
  ["Independiente", "Argentina", "#C8102E", "#FFFFFF", "lisa"],
  ["Racing Club", "Argentina", "#6CABDD", "#FFFFFF", "listras", "c", ["racing"]],
  ["San Lorenzo", "Argentina", "#1F3A8A", "#D52B1E", "listras"],
  ["Estudiantes", "Argentina", "#FFFFFF", "#D52B1E", "listras"],
  ["Vélez Sarsfield", "Argentina", "#FFFFFF", "#1F3A8A", "central", "c", ["velez"]],
  ["Newell's Old Boys", "Argentina", "#D52B1E", "#111111", "metades", "c", ["newells"]],
  ["Rosario Central", "Argentina", "#F2C230", "#1F3A8A", "lisa"],
  ["Peñarol", "Uruguai", "#F2C230", "#111111", "listras", "c", ["penarol"]],
  ["Nacional (URU)", "Uruguai", "#FFFFFF", "#D52B1E", "faixa", "c", ["nacional uruguai"]],
  ["Colo-Colo", "Chile", "#FFFFFF", "#111111", "lisa"],
  ["Universidad de Chile", "Chile", "#1F3A8A", "#D52B1E", "lisa"],
  ["Atlético Nacional", "Colômbia", "#FFFFFF", "#0B7A3B", "listras", "c", ["atletico nacional medellin"]],
  ["Independiente Medellín", "Colômbia", "#D52B1E", "#1F3A8A", "lisa", "c", ["medellin", "dim"]],
  ["Millonarios", "Colômbia", "#1F3A8A", "#FFFFFF", "lisa"],
  ["América de Cali", "Colômbia", "#D52B1E", "#FFFFFF", "lisa"],
  ["Junior de Barranquilla", "Colômbia", "#D52B1E", "#FFFFFF", "listras", "c", ["junior"]],
  ["LDU Quito", "Equador", "#FFFFFF", "#1F3A8A", "lisa"],
  ["Barcelona SC", "Equador", "#F2C230", "#D52B1E", "lisa"],
  ["Olimpia", "Paraguai", "#FFFFFF", "#111111", "listras"],
  ["Cerro Porteño", "Paraguai", "#1F3A8A", "#D52B1E", "listras", "c", ["cerro porteno"]],
  ["CF Monterrey", "México", "#1F3A8A", "#FFFFFF", "listras", "c", ["monterrey", "rayados"]],
  ["Tigres UANL", "México", "#F2C230", "#1F5FBF", "lisa", "c", ["tigres"]],
  ["Club América", "México", "#F2C230", "#1F3A8A", "lisa", "c", ["america mexico"]],
  ["Chivas", "México", "#D52B1E", "#FFFFFF", "listras", "c", ["guadalajara"]],
  ["Cruz Azul", "México", "#1F5FBF", "#FFFFFF", "lisa"],
  ["Pumas UNAM", "México", "#1F3A8A", "#F2C230", "lisa", "c", ["pumas"]],
  ["LAFC", "Estados Unidos", "#111111", "#F2C230", "lisa"],
  ["Inter Miami", "Estados Unidos", "#F7B5CD", "#111111", "lisa"],
  ["LA Galaxy", "Estados Unidos", "#FFFFFF", "#1F3A8A", "lisa"],
  ["Al-Nassr", "Arábia Saudita", "#F2C230", "#1F5FBF", "lisa"],
  ["Al-Hilal", "Arábia Saudita", "#1F5FBF", "#FFFFFF", "lisa"],
  ["Al Ahly", "Egito", "#D52B1E", "#FFFFFF", "lisa"],
];

export const norm = (t) => (t || "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

export const CLUBES = RAW.map(([n, p, c1, c2, pad, k = "c", ap = []]) => ({
  n, p, c: [c1, c2], pad, k, key: norm(n), aliases: [norm(n), ...ap.map(norm)],
}));

// "seleção da França" / "selecao brasileira" -> procura pelo país
function stripSelecao(q) {
  return q.replace(/^selecao (de |do |da |dos |das )?/, "");
}

export function searchClubes(query, extra = [], limit = 6) {
  const q = norm(query);
  if (q.length < 2) return [];
  const all = [...CLUBES, ...extra];
  const qs = stripSelecao(q);
  const scored = [];
  for (const e of all) {
    let s = 0;
    for (const a of e.aliases) {
      if (a === q || a === qs) s = Math.max(s, 100);
      else if (a.startsWith(q) || a.startsWith(qs)) s = Math.max(s, 80);
      else if (a.split(" ").some((w) => w.startsWith(q) || w.startsWith(qs))) s = Math.max(s, 60);
      else if (a.includes(q)) s = Math.max(s, 40);
    }
    if (s > 0) scored.push([s, e]);
  }
  scored.sort((a, b) => b[0] - a[0] || a[1].n.localeCompare(b[1].n));
  const seen = new Set();
  return scored.map((x) => x[1]).filter((e) => (seen.has(e.key) ? false : seen.add(e.key))).slice(0, limit);
}

export function findClube(name, extra = []) {
  const q = norm(name);
  if (!q) return null;
  return [...CLUBES, ...extra].find((e) => e.aliases.includes(q) || e.aliases.includes(stripSelecao(q))) || null;
}
