class AbrigoAnimais {
  constructor() {
    // Mapa canônico dos animais e seus favoritos (em UPPERCASE p/ comparação)
    this.ANIMAIS = {
      Rex:   { tipo: 'cão',    favoritos: ['RATO', 'BOLA'] },
      Mimi:  { tipo: 'gato',   favoritos: ['BOLA', 'LASER'] },
      Fofo:  { tipo: 'gato',   favoritos: ['BOLA', 'RATO', 'LASER'] },
      Zero:  { tipo: 'gato',   favoritos: ['RATO', 'BOLA'] },
      Bola:  { tipo: 'cão',    favoritos: ['CAIXA', 'NOVELO'] },
      Bebe:  { tipo: 'cão',    favoritos: ['LASER', 'RATO', 'BOLA'] },
      Loco:  { tipo: 'jabuti', favoritos: ['SKATE', 'RATO'] }, // ordem irrelevante
    };

    this.NOMES_VALIDOS = Object.keys(this.ANIMAIS);
    this.MAPA_NOME_UPPER = new Map(
      this.NOMES_VALIDOS.map((nome) => [nome.toUpperCase(), nome])
    );

    // Conjunto de brinquedos válidos
    this.BRINQUEDOS_VALIDOS = new Set(
      Object.values(this.ANIMAIS).flatMap((a) => a.favoritos)
    );
  }

  // ========== Helpers de parsing / validação ==========
  _csv(str) {
    if (!str || typeof str !== 'string') return [];
    return str
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  }

  _temDuplicados(arr, caseSensitive = true) {
    const seen = new Set();
    for (const item of arr) {
      const key = caseSensitive ? item : item.toUpperCase();
      if (seen.has(key)) return true;
      seen.add(key);
    }
    return false;
  }

  _normalizaBrinquedos(arr) {
    // Retorna em UPPERCASE, valida duplicados
    const up = arr.map((x) => x.toUpperCase());
    return up;
  }

  _validaAnimais(ordemAnimaisRaw) {
    // Converte p/ nome canônico (respeitando caixa na saída)
    const canonicos = [];
    for (const nomeRaw of ordemAnimaisRaw) {
      const nome = this.MAPA_NOME_UPPER.get(nomeRaw.toUpperCase());
      if (!nome) return { ok: false, erro: 'Animal inválido' };
      canonicos.push(nome);
    }
    // Duplicados (case-insensitive)
    if (this._temDuplicados(canonicos, false)) {
      return { ok: false, erro: 'Animal inválido' };
    }
    return { ok: true, lista: canonicos };
  }

  _validaBrinquedos(lista) {
    // Invalidos ou duplicados (dentro de cada pessoa)
    if (this._temDuplicados(lista, true)) return { ok: false };
    for (const b of lista) {
      if (!this.BRINQUEDOS_VALIDOS.has(b)) return { ok: false };
    }
    return { ok: true };
  }

  // Checa se 'favoritos' é subsequência de 'pessoaToys'
  _subsequencia(favoritos, pessoaToys) {
    let i = 0;
    for (const toy of pessoaToys) {
      if (toy === favoritos[i]) {
        i += 1;
        if (i === favoritos.length) return true;
      }
    }
    return favoritos.length === 0;
  }

  // Para Loco: precisa conter todos os favoritos, ignorando ordem
  _contémTodos(favoritos, pessoaToys) {
    const set = new Set(pessoaToys);
    return favoritos.every((f) => set.has(f));
  }

  // Decide se a pessoa é elegível para um animal (considerando limite já fora)
  _pessoaElegivel(animal, pessoaToys) {
    const info = this.ANIMAIS[animal];
    const favs = info.favoritos;
    if (animal === 'Loco') {
      // ordem não importa, precisa conter ambos
      return this._contémTodos(favs, pessoaToys);
    }
    // demais animais: subsequência (ordem importa)
    return this._subsequencia(favs, pessoaToys);
  }

  // ========== Método principal ==========
  encontraPessoas(brinquedosPessoa1, brinquedosPessoa2, ordemAnimais) {
    // 1) Parse
    const p1Raw = this._csv(brinquedosPessoa1);
    const p2Raw = this._csv(brinquedosPessoa2);
    const ordemRaw = this._csv(ordemAnimais);

    // 2) Normaliza brinquedos
    const p1 = this._normalizaBrinquedos(p1Raw);
    const p2 = this._normalizaBrinquedos(p2Raw);

    // 3) Valida ANIMAIS primeiro (segue padrão do enunciado/exemplo)
    const va = this._validaAnimais(ordemRaw);
    if (!va.ok) return { erro: va.erro };
    const ordem = va.lista;

    // 4) Valida BRINQUEDOS (por pessoa)
    const v1 = this._validaBrinquedos(p1);
    const v2 = this._validaBrinquedos(p2);
    if (!v1.ok || !v2.ok) return { erro: 'Brinquedo inválido' };

    // 5) Adoção
    const limite = { 1: 0, 2: 0 }; // contagem por pessoa
    const resultados = [];          // { nome, destino: 'abrigo'|'pessoa 1'|'pessoa 2' }
    const locoPendentes = [];       // [{ nome, pessoaAlvo: 1|2 }]

    for (const nome of ordem) {
      const eleg1 = this._pessoaElegivel(nome, p1) && limite[1] < 3;
      const eleg2 = this._pessoaElegivel(nome, p2) && limite[2] < 3;

      // Se ambos podem, vai pro abrigo (empate)
      if (eleg1 && eleg2) {
        resultados.push({ nome, destino: 'abrigo' });
        continue;
      }

      // Se apenas um pode
      if (eleg1 || eleg2) {
        const pessoa = eleg1 ? 1 : 2;

        if (nome === 'Loco') {
          // Loco exige companhia: se a pessoa já tem alguém, adota agora; senão, pendente
          if (limite[pessoa] >= 1 && limite[pessoa] < 3) {
            resultados.push({ nome, destino: `pessoa ${pessoa}` });
            limite[pessoa] += 1;
          } else {
            // deixar para a segunda passada
            locoPendentes.push({ nome, pessoaAlvo: pessoa });
          }
        } else {
          resultados.push({ nome, destino: `pessoa ${pessoa}` });
          limite[pessoa] += 1;
        }
        continue;
      }

      // Ninguém pode
      resultados.push({ nome, destino: 'abrigo' });
    }

    // 6) Segunda passada: Loco(s) pendentes
    for (const pend of locoPendentes) {
      const { nome, pessoaAlvo } = pend;
      if (limite[pessoaAlvo] >= 1 && limite[pessoaAlvo] < 3) {
        resultados.push({ nome, destino: `pessoa ${pessoaAlvo}` });
        limite[pessoaAlvo] += 1;
      } else {
        resultados.push({ nome, destino: 'abrigo' });
      }
    }

    // 7) Monta saída em ordem alfabética por nome do animal
    const lista = resultados
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
      .map((r) => `${r.nome} - ${r.destino}`);

    return { lista };
  }
}

export { AbrigoAnimais as AbrigoAnimais };
