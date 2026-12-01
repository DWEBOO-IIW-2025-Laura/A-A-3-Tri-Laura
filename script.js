

// Resolução dos 19 exercícios em JavaScript (Node.js 18+)
// Como rodar:  node exercicios.js

const readline = require("readline/promises");
const { stdin: input, stdout: output } = require("process");
const rl = readline.createInterface({ input, output });

// ---------- Utilitários ----------
const perguntar = (txt) => rl.question(txt);

async function lerNumero(txt, { min = -Infinity, max = Infinity, inteiro = false } = {}) {
  while (true) {
    const bruto = (await perguntar(txt)).trim().replace(",", ".");
    const n = Number(bruto);
    if (bruto === "" || Number.isNaN(n)) { console.log("  ⚠ Digite um número válido."); continue; }
    if (inteiro && !Number.isInteger(n)) { console.log("  ⚠ Digite um número inteiro."); continue; }
    if (n < min || n > max) { console.log(`  ⚠ O valor deve estar entre ${min} e ${max}.`); continue; }
    return n;
  }
}

const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const lista = (arr) => (arr.length ? arr.join(", ") : "(nenhum)");
const intervalo = (ini, fim) => Array.from({ length: fim - ini + 1 }, (_, i) => ini + i);

// ---------- 1) Aprovação em LAEC ----------
// Critério assumido: média dos conceitos >= C (A=4, B=3, C=2, D=1) e frequência média >= 75%
async function ex1() {
  const valor = { A: 4, B: 3, C: 2, D: 1 };
  const conceitos = [], freqs = [];
  for (let i = 1; i <= 3; i++) {
    let c;
    while (!(c in valor)) c = (await perguntar(`Conceito do ${i}º trimestre (A, B, C ou D): `)).trim().toUpperCase();
    conceitos.push(c);
    freqs.push(await lerNumero(`Frequência do ${i}º trimestre (0-100%): `, { min: 0, max: 100 }));
  }
  const mediaConceito = conceitos.reduce((s, c) => s + valor[c], 0) / 3;
  const mediaFreq = freqs.reduce((s, f) => s + f, 0) / 3;
  console.log(`\nMédia dos conceitos: ${mediaConceito.toFixed(2)} | Frequência média: ${mediaFreq.toFixed(1)}%`);
  console.log(mediaConceito >= 2 && mediaFreq >= 75 ? "✅ Aluno APROVADO em LAEC" : "❌ Aluno REPROVADO em LAEC");
}

// ---------- 2) Vogais e consoantes ----------
async function ex2() {
  const frase = await perguntar("Digite uma frase: ");
  const base = (ch) => ch.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const letras = [...frase].filter((ch) => /\p{L}/u.test(ch));
  const vogais = letras.filter((ch) => "aeiou".includes(base(ch)));
  const consoantes = letras.filter((ch) => !"aeiou".includes(base(ch)));
  console.log("Vogais:", vogais.join(""));
  console.log("Consoantes:", consoantes.join(""));
}

// ---------- 3) Operações com 2 números ----------
async function ex3() {
  const a = await lerNumero("Primeiro número: ");
  const b = await lerNumero("Segundo número: ");
  console.log(`a) Soma: ${a + b}`);
  console.log(`b) Primeiro × quadrado do segundo: ${a * b ** 2}`);
  console.log(`c) Quadrado do primeiro: ${a ** 2}`);
  console.log(`d) Raiz da soma dos quadrados: ${Math.sqrt(a ** 2 + b ** 2)}`);
  console.log(`e) Seno da diferença (radianos): ${Math.sin(a - b)}`);
}

// ---------- 4) Calculadora ----------
async function ex4() {
  const v1 = await lerNumero("Valor 1: ");
  let op;
  while (!["+", "-", "*", "/"].includes(op)) op = (await perguntar("Operador (+, -, *, /): ")).trim();
  const v2 = await lerNumero("Valor 2: ");
  if (op === "/" && v2 === 0) return console.log("❌ Divisão por zero não é permitida.");
  const r = { "+": v1 + v2, "-": v1 - v2, "*": v1 * v2, "/": v1 / v2 }[op];
  console.log(`${v1} ${op} ${v2} = ${r}`);
}

// ---------- 5) Formas de pagamento ----------
async function menuPagamento() {
  console.log("\nOpções de pagamento:");
  console.log("  a) À vista com 10% de desconto");
  console.log("  b) Em duas vezes (preço da etiqueta)");
  console.log("  c) De 3 a 10 vezes com 3% de juros ao mês (compras acima de R$ 100,00)");
  let op;
  while (!["a", "b", "c"].includes(op)) op = (await perguntar("Escolha a opção: ")).trim().toLowerCase();
  return op;
}
function pagamentoAVista(total) {
  console.log(`À vista com 10% de desconto: ${brl(total * 0.9)}`);
}
function pagamentoDuasVezes(total) {
  console.log(`2 parcelas de ${brl(total / 2)} (total ${brl(total)})`);
}
async function pagamentoParcelado(total) {
  if (total <= 100) return console.log("❌ Parcelamento disponível apenas para compras acima de R$ 100,00.");
  const n = await lerNumero("Número de parcelas (3 a 10): ", { min: 3, max: 10, inteiro: true });
  const totalComJuros = total * 1.03 ** n; // juros compostos
  console.log(`${n} parcelas de ${brl(totalComJuros / n)} (total ${brl(totalComJuros)})`);
}
async function ex5() {
  const total = await lerNumero("Total gasto pelo cliente (R$): ", { min: 0.01 });
  const op = await menuPagamento();
  if (op === "a") pagamentoAVista(total);
  else if (op === "b") pagamentoDuasVezes(total);
  else await pagamentoParcelado(total);
}

// ---------- 6) Bônus ----------
async function ex6() {
  const salario = await lerNumero("Salário (R$): ", { min: 0 });
  const anos = await lerNumero("Tempo de serviço (anos): ", { min: 0 });
  const perc = anos >= 6 ? 0.2 : 0.1;
  console.log(`Bônus de ${perc * 100}%: ${brl(salario * perc)}`);
}

// ---------- 7) Pares, ímpares e múltiplos até n + 1000 ----------
async function ex7() {
  const n = await lerNumero("Digite um número inteiro: ", { inteiro: true });
  const nums = intervalo(n, n + 1000);
  console.log("Pares:", lista(nums.filter((x) => x % 2 === 0)));
  console.log("Ímpares:", lista(nums.filter((x) => Math.abs(x) % 2 === 1)));
  console.log("Múltiplos de 3:", lista(nums.filter((x) => x % 3 === 0)));
  console.log("Múltiplos de 4:", lista(nums.filter((x) => x % 4 === 0)));
  console.log("Múltiplos de 5:", lista(nums.filter((x) => x % 5 === 0)));
}

// ---------- 8 e 10) Agrupamento por escolha do usuário ----------
async function agrupar(inicio, divisorMultiplo) {
  const n = await lerNumero("Digite um número maior que zero: ", { min: 1, inteiro: true });
  console.log(`Como agrupar? 1) Pares  2) Ímpares  3) Múltiplos de ${divisorMultiplo}`);
  const op = await lerNumero("Opção: ", { min: 1, max: 3, inteiro: true });
  const filtros = {
    1: [(x) => x % 2 === 0, "pares"],
    2: [(x) => x % 2 === 1, "ímpares"],
    3: [(x) => x % divisorMultiplo === 0, `múltiplos de ${divisorMultiplo}`],
  };
  const [fn, nome] = filtros[op];
  const res = intervalo(inicio, n).filter(fn);
  console.log(res.length ? `Números ${nome}: ${res.join(", ")}` : `Não foi possível apresentar valores para o grupo "${nome}".`);
}
const ex8 = () => agrupar(1, 5);   // entre 0 e n (0 não entra na listagem)
const ex10 = () => agrupar(1, 6);  // entre 1 e n

// ---------- 9) Fibonacci (30 termos) ----------
async function ex9() {
  const fib = [1, 1];
  while (fib.length < 30) fib.push(fib.at(-1) + fib.at(-2));
  console.log(fib.join(", "));
}

// ---------- 11) 50 números no intervalo [30, 90] ----------
async function ex11() {
  let cont = 0;
  for (let i = 1; i <= 50; i++) {
    const n = await lerNumero(`Número ${i}/50: `);
    if (n >= 30 && n <= 90) cont++;
  }
  console.log(`Números no intervalo de 30 a 90: ${cont}`);
}

// ---------- 12) Horas -> minutos e segundos ----------
async function ex12() {
  const h = await lerNumero("Valor em horas: ", { min: 0 });
  console.log(`${h} h = ${h * 60} minutos = ${h * 3600} segundos`);
}

// ---------- 13) 20 números: soma de pares e ímpares ----------
async function ex13() {
  let somaPar = 0, somaImpar = 0;
  for (let i = 1; i <= 20; i++) {
    const n = await lerNumero(`Número ${i}/20 (inteiro): `, { inteiro: true });
    if (n % 2 === 0) somaPar += n; else somaImpar += n;
  }
  console.log(`Soma dos pares: ${somaPar}\nSoma dos ímpares: ${somaImpar}`);
}

// ---------- 14) Dólar -> Real ----------
async function ex14() {
  const cotacao = await lerNumero("Cotação do dólar (R$): ", { min: 0.0001 });
  const usd = await lerNumero("Quantidade de dólares (US$): ", { min: 0 });
  console.log(`US$ ${usd.toFixed(2)} = ${brl(usd * cotacao)}`);
}

// ---------- 15) PG ----------
async function ex15() {
  const a1 = await lerNumero("Primeiro termo: ");
  const q = await lerNumero("Razão: ");
  console.log(Array.from({ length: 30 }, (_, i) => a1 * q ** i).join(", "));
}

// ---------- 16) PA ----------
async function ex16() {
  const a1 = await lerNumero("Primeiro termo: ");
  const r = await lerNumero("Razão: ");
  console.log(Array.from({ length: 30 }, (_, i) => a1 + r * i).join(", "));
}

// ---------- 17) Equação do 2º grau ----------
async function ex17() {
  const a = await lerNumero("Valor de a: ");
  if (a === 0) return console.log("❌ A equação não é do segundo grau (a = 0). Encerrando.");
  const b = await lerNumero("Valor de b: ");
  const c = await lerNumero("Valor de c: ");
  const delta = b ** 2 - 4 * a * c;
  console.log(`Delta = ${delta}`);
  if (delta < 0) return console.log("A equação não possui raízes reais.");
  if (delta === 0) return console.log(`A equação possui uma única raiz real: x = ${-b / (2 * a)}`);
  const x1 = (-b + Math.sqrt(delta)) / (2 * a);
  const x2 = (-b - Math.sqrt(delta)) / (2 * a);
  console.log(`A equação possui duas raízes reais: x1 = ${x1} e x2 = ${x2}`);
}

// ---------- 18) Tabuada com múltiplos < 1000 ----------
async function ex18() {
  const n = await lerNumero("Digite um número inteiro maior que zero: ", { min: 1, inteiro: true });
  for (let k = 1; n * k < 1000; k++) console.log(`${n} x ${k} = ${n * k}`);
}

// ---------- 19) Pares e ímpares até n + 100 ----------
async function ex19() {
  const n = await lerNumero("Digite um número inteiro: ", { inteiro: true });
  const nums = intervalo(n, n + 100);
  console.log("Pares:", lista(nums.filter((x) => x % 2 === 0)));
  console.log("Ímpares:", lista(nums.filter((x) => Math.abs(x) % 2 === 1)));
}

// ---------- Menu ----------
const exercicios = {
  1: ["Aprovação em LAEC", ex1], 2: ["Vogais e consoantes", ex2], 3: ["Operações com 2 números", ex3],
  4: ["Calculadora", ex4], 5: ["Formas de pagamento", ex5], 6: ["Bônus de fim de ano", ex6],
  7: ["Pares, ímpares e múltiplos (+1000)", ex7], 8: ["Agrupar (pares/ímpares/múltiplos de 5)", ex8],
  9: ["Fibonacci (30 termos)", ex9], 10: ["Agrupar (pares/ímpares/múltiplos de 6)", ex10],
  11: ["50 números entre 30 e 90", ex11], 12: ["Horas em minutos e segundos", ex12],
  13: ["Soma de pares e ímpares (20 números)", ex13], 14: ["Dólar para Real", ex14],
  15: ["Progressão Geométrica", ex15], 16: ["Progressão Aritmética", ex16],
  17: ["Equação do 2º grau", ex17], 18: ["Tabuada (múltiplos < 1000)", ex18],
  19: ["Pares e ímpares (+100)", ex19],
};

async function main() {
  while (true) {
    console.log("\n=========== EXERCÍCIOS ===========");
    for (const [num, [nome]] of Object.entries(exercicios)) console.log(`${String(num).padStart(2)}) ${nome}`);
    console.log(" 0) Sair");
    const op = await lerNumero("Escolha o exercício: ", { min: 0, max: 19, inteiro: true });
    if (op === 0) break;
    console.log(`\n--- Exercício ${op}: ${exercicios[op][0]} ---`);
    await exercicios[op][1]();
  }
  rl.close();
  console.log("Até mais! 👋");
}

main();