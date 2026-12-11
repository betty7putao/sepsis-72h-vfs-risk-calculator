(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.SepsisRiskModel = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const intercept = 0.2752301421429304;

  const features = [
    { id: "cirrhosis", source: "Cirrhosis", type: "binary", coefficient: 0.22110710436584807, en: "Cirrhosis", zh: "肝硬化", default: 0 },
    { id: "heartFailure", source: "Heart failure", type: "binary", coefficient: 0.25030387435388363, en: "Heart failure", zh: "心力衰竭", default: 0 },
    { id: "myocardialInfarction", source: "Myocardial infarction", type: "binary", coefficient: 0.7070967413751068, en: "Myocardial infarction", zh: "心肌梗死", default: 0 },
    { id: "mechanicalVentilation", source: "Mechanical ventilation", type: "binary", coefficient: 1.3352094657374847, en: "Mechanical ventilation", zh: "机械通气", default: 0 },
    { id: "crrt", source: "CRRT", type: "binary", coefficient: 1.5487137816900152, en: "CRRT", zh: "连续性肾脏替代治疗", default: 0 },
    { id: "vasopressin", source: "Vasopressin use", type: "binary", coefficient: 1.1173122037706822, en: "Vasopressin use", zh: "使用血管加压素", default: 0 },
    { id: "phenylephrine", source: "Phenylephrine use", type: "binary", coefficient: 0.9674227740000744, en: "Phenylephrine use", zh: "使用去氧肾上腺素", default: 0 },
    { id: "norepinephrine", source: "Norepinephrine use", type: "binary", coefficient: 0.7534382273217066, en: "Norepinephrine use", zh: "使用去甲肾上腺素", default: 0 },
    { id: "age", source: "Age", type: "number", coefficient: -0.0020534190997392064, en: "Age", zh: "年龄", unit: "years", unitZh: "岁", default: 69, step: 1, observed: [19, 99], plausible: [18, 120] },
    { id: "hemoglobin", source: "Initial hemoglobin", type: "number", coefficient: 0.04835411964923054, en: "Hemoglobin", zh: "血红蛋白", unit: "g/dL", unitZh: "g/dL", default: 9.8, step: 0.1, observed: [2.3, 19.8], plausible: [1, 25] },
    { id: "wbc", source: "Initial white blood cell count", type: "number", coefficient: 0.005485390565364659, en: "White blood cell count", zh: "白细胞计数", unit: "×10⁹/L", unitZh: "×10⁹/L", default: 13.4, step: 0.1, observed: [0, 310.8], plausible: [0, 500] },
    { id: "potassium", source: "Initial potassium", type: "number", coefficient: 0.10237933191806477, en: "Potassium", zh: "血钾", unit: "mmol/L", unitZh: "mmol/L", default: 4.1, step: 0.1, observed: [1.8, 9.7], plausible: [1, 12] },
    { id: "creatinine", source: "Initial creatinine", type: "number", coefficient: 0.06476496595687509, en: "Creatinine", zh: "肌酐", unit: "mg/dL", unitZh: "mg/dL", default: 1.4, step: 0.1, observed: [0, 23], plausible: [0, 30] },
    { id: "bun", source: "Initial blood urea nitrogen", type: "number", coefficient: 0.0025507360909297703, en: "Blood urea nitrogen", zh: "血尿素氮", unit: "mg/dL", unitZh: "mg/dL", default: 28, step: 1, observed: [3, 227], plausible: [0, 300] },
    { id: "ast", source: "Initial aspartate aminotransferase", type: "number", coefficient: 0.00008099499112529106, en: "Aspartate aminotransferase", zh: "天冬氨酸氨基转移酶", unit: "U/L", unitZh: "U/L", default: 41, step: 1, observed: [3, 15840], plausible: [0, 50000] },
    { id: "albumin", source: "Initial albumin", type: "number", coefficient: -0.5646914885833526, en: "Albumin", zh: "白蛋白", unit: "g/dL", unitZh: "g/dL", default: 2.7, step: 0.1, observed: [0.9, 5.5], plausible: [0.5, 7] },
    { id: "bilirubin", source: "Initial total bilirubin", type: "number", coefficient: 0.018900919096432645, en: "Total bilirubin", zh: "总胆红素", unit: "mg/dL", unitZh: "mg/dL", default: 0.7, step: 0.1, observed: [0, 62], plausible: [0, 100] },
    { id: "anionGap", source: "Initial anion gap", type: "number", coefficient: 0.002630650801143407, en: "Anion gap", zh: "阴离子间隙", unit: "mmol/L", unitZh: "mmol/L", default: 15, step: 1, observed: [1, 47], plausible: [0, 60] },
    { id: "bicarbonate", source: "Initial bicarbonate", type: "number", coefficient: -0.034566412278122224, en: "Bicarbonate", zh: "碳酸氢根", unit: "mmol/L", unitZh: "mmol/L", default: 21, step: 1, observed: [4, 50], plausible: [1, 60] }
  ];

  function linearPredictor(values) {
    return features.reduce((sum, feature) => {
      const value = Number(values[feature.id]);
      if (!Number.isFinite(value)) throw new TypeError("Missing or invalid value: " + feature.id);
      if (feature.type === "binary" && value !== 0 && value !== 1) {
        throw new RangeError("Binary feature must be 0 or 1: " + feature.id);
      }
      return sum + feature.coefficient * value;
    }, intercept);
  }

  function calculateRisk(values) {
    const score = linearPredictor(values);
    return score >= 0 ? 1 / (1 + Math.exp(-score)) : Math.exp(score) / (1 + Math.exp(score));
  }

  function defaultValues() {
    return Object.fromEntries(features.map((feature) => [feature.id, feature.default]));
  }

  return Object.freeze({
    version: "1.0.0",
    intercept,
    features: Object.freeze(features),
    calculateRisk,
    linearPredictor,
    defaultValues,
    validation: Object.freeze({
      mimic4: { auc: 0.770, ci: [0.753, 0.786], threshold: 0.508 },
      mimic3: { auc: 0.733, ci: [0.716, 0.750], threshold: 0.523 },
      eicu: { auc: 0.819, ci: [0.810, 0.827], threshold: 0.422 }
    })
  });
});
