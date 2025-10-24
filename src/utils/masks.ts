
// Função para aplicar máscara de CPF ou CNPJ
export const applyDocumentMask = (value: string) => {
  // Remove todos os caracteres não numéricos
  const numericValue = value.replace(/\D/g, "");
  
  // Limita o tamanho máximo para 14 dígitos (CNPJ)
  const limitedValue = numericValue.slice(0, 14);
  
  // Aplica a máscara de acordo com o comprimento
  if (limitedValue.length <= 11) {
    // Máscara de CPF: 000.000.000-00
    return limitedValue
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  } else {
    // Máscara de CNPJ: 00.000.000/0000-00
    return limitedValue
      .replace(/(\d{2})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1/$2")
      .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
  }
};

// Função para aplicar máscara apenas de CNPJ
export const applyCnpjMask = (value: string) => {
  // Remove todos os caracteres não numéricos
  const numericValue = value.replace(/\D/g, "");
  
  // Limita o tamanho máximo para 14 dígitos (CNPJ)
  const limitedValue = numericValue.slice(0, 14);
  
  // Máscara de CNPJ: 00.000.000/0000-00
  return limitedValue
    .replace(/(\d{2})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
};

// Remove a máscara e retorna apenas os números
export const removeDocumentMask = (value: string) => {
  return value.replace(/\D/g, "");
};

// Validação de CPF
export const isValidCPF = (cpf: string) => {
  const cleanCPF = removeDocumentMask(cpf);
  
  if (cleanCPF.length !== 11) return false;
  
  // Verifica se todos os dígitos são iguais
  if (/^(\d)\1{10}$/.test(cleanCPF)) return false;
  
  // Validação do primeiro dígito verificador
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleanCPF.charAt(i)) * (10 - i);
  }
  let remainder = 11 - (sum % 11);
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleanCPF.charAt(9))) return false;
  
  // Validação do segundo dígito verificador
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleanCPF.charAt(i)) * (11 - i);
  }
  remainder = 11 - (sum % 11);
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleanCPF.charAt(10))) return false;
  
  return true;
};

// Validação de CNPJ
export const isValidCNPJ = (cnpj: string) => {
  const cleanCNPJ = removeDocumentMask(cnpj);
  
  if (cleanCNPJ.length !== 14) return false;
  
  // Verifica se todos os dígitos são iguais
  if (/^(\d)\1{13}$/.test(cleanCNPJ)) return false;
  
  // Validação do primeiro dígito verificador
  const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += parseInt(cleanCNPJ.charAt(i)) * weights1[i];
  }
  let remainder = sum % 11;
  const digit1 = remainder < 2 ? 0 : 11 - remainder;
  if (digit1 !== parseInt(cleanCNPJ.charAt(12))) return false;
  
  // Validação do segundo dígito verificador
  const weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  sum = 0;
  for (let i = 0; i < 13; i++) {
    sum += parseInt(cleanCNPJ.charAt(i)) * weights2[i];
  }
  remainder = sum % 11;
  const digit2 = remainder < 2 ? 0 : 11 - remainder;
  if (digit2 !== parseInt(cleanCNPJ.charAt(13))) return false;
  
  return true;
};

// Validação de CPF ou CNPJ
export const isValidDocument = (document: string) => {
  const cleanDocument = removeDocumentMask(document);
  
  if (cleanDocument.length === 11) {
    return isValidCPF(document);
  } else if (cleanDocument.length === 14) {
    return isValidCNPJ(document);
  }
  
  return false;
};

// Validação específica de CNPJ
export const isValidCnpjOnly = (cnpj: string) => {
  return isValidCNPJ(cnpj);
};

// Função para determinar o tipo do documento
export const getDocumentType = (document: string) => {
  const cleanDocument = removeDocumentMask(document);
  
  if (cleanDocument.length <= 11) {
    return 'CPF';
  } else {
    return 'CNPJ';
  }
};

// Nova função para validar documentos em tempo real (incluindo casos incompletos)
export const validateDocumentRealTime = (document: string) => {
  const cleanDocument = removeDocumentMask(document);
  
  // Se não há nenhum dígito, não mostra erro
  if (cleanDocument.length === 0) {
    return { isValid: true, error: "" };
  }
  
  // Se tem entre 1-10 dígitos, assume que é CPF em construção
  if (cleanDocument.length >= 1 && cleanDocument.length <= 10) {
    return { isValid: false, error: "CPF incompleto" };
  }
  
  // Se tem exatamente 11 dígitos, valida como CPF
  if (cleanDocument.length === 11) {
    const isValid = isValidCPF(document);
    return { isValid, error: isValid ? "" : "CPF inválido" };
  }
  
  // Se tem entre 12-13 dígitos, assume que é CNPJ em construção
  if (cleanDocument.length >= 12 && cleanDocument.length <= 13) {
    return { isValid: false, error: "CNPJ incompleto" };
  }
  
  // Se tem exatamente 14 dígitos, valida como CNPJ
  if (cleanDocument.length === 14) {
    const isValid = isValidCNPJ(document);
    return { isValid, error: isValid ? "" : "CNPJ inválido" };
  }
  
  return { isValid: false, error: "Documento inválido" };
};

// Nova função para validar apenas CNPJ em tempo real
export const validateCnpjRealTime = (cnpj: string) => {
  const cleanCnpj = removeDocumentMask(cnpj);
  
  // Se não há nenhum dígito, não mostra erro
  if (cleanCnpj.length === 0) {
    return { isValid: true, error: "" };
  }
  
  // Se tem entre 1-13 dígitos, CNPJ incompleto
  if (cleanCnpj.length >= 1 && cleanCnpj.length <= 13) {
    return { isValid: false, error: "CNPJ incompleto" };
  }
  
  // Se tem exatamente 14 dígitos, valida como CNPJ
  if (cleanCnpj.length === 14) {
    const isValid = isValidCNPJ(cnpj);
    return { isValid, error: isValid ? "" : "CNPJ inválido" };
  }
  
  return { isValid: false, error: "CNPJ inválido" };
};
