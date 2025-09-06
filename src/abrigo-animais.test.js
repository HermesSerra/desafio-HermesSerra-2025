import { AbrigoAnimais } from "./abrigo-animais";

describe('Abrigo de Animais', () => {

  test('Deve rejeitar animal inválido', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('CAIXA,RATO', 'RATO,BOLA', 'Lulu');
    expect(resultado.erro).toBe('Animal inválido');
    expect(resultado.lista).toBeFalsy();
  });

  test('Deve encontrar pessoa para um animal', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      'RATO,BOLA', 'RATO,NOVELO', 'Rex,Fofo');
    expect(resultado.lista[0]).toBe('Fofo - abrigo');
    expect(resultado.lista[1]).toBe('Rex - pessoa 1');
    expect(resultado.lista.length).toBe(2);
    expect(resultado.erro).toBeFalsy();
  });

  test('Deve encontrar pessoa para um animal intercalando brinquedos', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('BOLA,LASER',
      'BOLA,NOVELO,RATO,LASER', 'Mimi,Fofo,Rex,Bola');

    expect(resultado.lista[0]).toBe('Bola - abrigo');
    expect(resultado.lista[1]).toBe('Fofo - pessoa 2');
    expect(resultado.lista[2]).toBe('Mimi - abrigo');
    expect(resultado.lista[3]).toBe('Rex - abrigo');
    expect(resultado.lista.length).toBe(4);
    expect(resultado.erro).toBeFalsy();
  });

  // ----------------- TESTES EXTRAS -----------------

  test('Deve rejeitar brinquedo inválido', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('ESPADA', 'RATO', 'Rex');
    expect(resultado.erro).toBe('Brinquedo inválido');
    expect(resultado.lista).toBeFalsy();
  });

  test('Deve rejeitar brinquedos duplicados para a mesma pessoa', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('RATO,RATO,BOLA', 'LASER', 'Rex');
    expect(resultado.erro).toBe('Brinquedo inválido');
    expect(resultado.lista).toBeFalsy();
  });

  test('Nenhuma pessoa consegue adotar → animal vai para o abrigo', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('CAIXA', 'NOVELO', 'Rex');
    expect(resultado.lista).toContain('Rex - abrigo');
  });

  test('Se ambos podem adotar, animal vai para o abrigo (empate)', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('RATO,BOLA', 'RATO,BOLA', 'Rex');
    expect(resultado.lista).toContain('Rex - abrigo');
  });

  test('Pessoa não pode adotar mais de 3 animais', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      'RATO,BOLA,LASER,CAIXA,NOVELO',
      'RATO',
      'Rex,Mimi,Fofo,Zero,Bola,Bebe'
    );
    const adotadosP1 = resultado.lista.filter(x => x.includes('pessoa 1')).length;
    expect(adotadosP1).toBeLessThanOrEqual(3);
  });

  test('Loco só pode ser adotado se pessoa já tiver outro animal', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      'RATO,SKATE,BOLA,LASER',
      'CAIXA',
      'Loco,Rex'
    );
    expect(resultado.lista).toContain('Rex - pessoa 1');
    expect(resultado.lista).toContain('Loco - pessoa 1');
  });

  test('Loco vai para o abrigo se não tiver companhia', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      'RATO,SKATE',
      'NOVELO',
      'Loco'
    );
    expect(resultado.lista).toContain('Loco - abrigo');
  });
});
