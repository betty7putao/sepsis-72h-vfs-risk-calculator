(function () {
  "use strict";

  const model = window.SepsisRiskModel;
  const form = document.getElementById("riskForm");
  const binaryFields = document.getElementById("binaryFields");
  const numericFields = document.getElementById("numericFields");
  const riskValue = document.getElementById("riskValue");
  const riskMeterFill = document.getElementById("riskMeterFill");
  const formAlert = document.getElementById("formAlert");
  const referenceMessage = document.getElementById("referenceMessage");
  const languageButton = document.getElementById("languageButton");
  let language = "en";

  const copy = {
    en: {
      brand: "Sepsis Risk Calculator",
      brandSub: "Vasopressor-free survival",
      privacyShort: "Local calculation",
      researchUse: "For research use only",
      title: "72-hour vasopressor-free survival failure risk",
      subtitle: "Estimate the probability of death between 24 and 72 hours after ICU admission or continued vasopressor use during hours 48–72.",
      privacy: "All calculations run in this browser. Values are not stored or transmitted.",
      step1: "Step 1",
      clinicalHeading: "Clinical characteristics",
      clinicalHelp: "Select conditions and treatments present during the first 24 ICU hours.",
      step2: "Step 2",
      labsHeading: "Age and first laboratory results",
      labsHelp: "Use the first value recorded within 24 hours after ICU admission.",
      reset: "Reset example",
      calculate: "Calculate risk",
      resultLabel: "Estimated probability",
      resultOutcome: "Failure to achieve vasopressor-free survival by 72 hours",
      resultCaution: "This probability supports research and validation. It must not replace clinical judgment or guide treatment on its own.",
      modelHeading: "Model context",
      modelType: "Model",
      predictors: "Predictors",
      development: "Development",
      validation: "Validation",
      evidenceKicker: "Validation evidence",
      evidenceTitle: "Performance across three cohorts",
      evidenceNote: "Thresholds maximize the Youden index within each cohort and are descriptive, not universal treatment cutoffs.",
      cohort: "Cohort",
      threshold: "Threshold",
      sensitivity: "Sensitivity",
      specificity: "Specificity",
      whoHeading: "Intended population",
      whoText: "Adults with Sepsis-3 who reached the 24-hour ICU prediction point. Inputs describe the first 24 ICU hours.",
      limitsHeading: "Important limitations",
      limitsText: "Calibration varied across databases and deviated more in eICU-CRD. Recalibration is recommended before clinical implementation in a new setting.",
      unitsHeading: "Units and missing data",
      unitsText: "Enter values in the displayed units. The published model was developed after multiple imputation; this calculator requires all 19 inputs and does not impute missing values.",
      footer: "Research prototype derived from the final logistic regression model. Version 1.0 · 11 December 2026.",
      yes: "Yes",
      no: "No",
      observed: "Development range",
      outsideObserved: "Outside the MIMIC-IV development range",
      invalid: "Enter every value in the requested unit and within a physiologically plausible range.",
      aboveReference: "Above the MIMIC-IV internal validation reference threshold (50.8%). This is not a universal clinical cutoff.",
      belowReference: "Below the MIMIC-IV internal validation reference threshold (50.8%). This is not a universal clinical cutoff."
    },
    zh: {
      brand: "脓毒症风险计算器",
      brandSub: "72小时无血管升压药生存",
      privacyShort: "本地计算",
      researchUse: "仅供科研使用",
      title: "72小时无血管升压药生存失败风险",
      subtitle: "估算ICU入住后24–72小时内死亡，或48–72小时仍使用血管升压药的概率。",
      privacy: "所有计算均在本浏览器内完成，不储存、不传输输入数据。",
      step1: "第1步",
      clinicalHeading: "临床特征",
      clinicalHelp: "选择ICU入住后前24小时内存在的合并症和治疗。",
      step2: "第2步",
      labsHeading: "年龄与首次实验室结果",
      labsHelp: "填写ICU入住后前24小时内首次记录的数值。",
      reset: "恢复示例值",
      calculate: "计算风险",
      resultLabel: "预测概率",
      resultOutcome: "72小时无血管升压药生存失败",
      resultCaution: "该概率仅用于科研和模型验证，不能替代临床判断，也不能单独用于治疗决策。",
      modelHeading: "模型信息",
      modelType: "模型",
      predictors: "预测变量",
      development: "开发队列",
      validation: "验证队列",
      evidenceKicker: "验证证据",
      evidenceTitle: "三个队列中的模型表现",
      evidenceNote: "各阈值均由相应队列的最大Youden指数确定，仅用于描述，不是通用治疗界值。",
      cohort: "队列",
      threshold: "阈值",
      sensitivity: "敏感度",
      specificity: "特异度",
      whoHeading: "适用人群",
      whoText: "达到ICU入住后24小时预测时点的Sepsis-3成年患者；输入信息均来自ICU前24小时。",
      limitsHeading: "重要局限",
      limitsText: "模型校准在不同数据库间存在差异，eICU-CRD偏离更明显；在新场景临床应用前建议重新校准。",
      unitsHeading: "单位与缺失值",
      unitsText: "请按页面所示单位输入。论文模型基于多重插补后的数据开发；本计算器要求19项输入完整，不执行缺失值插补。",
      footer: "依据论文最终逻辑回归模型制作的科研原型。版本1.0 · 2026年12月11日。",
      yes: "是",
      no: "否",
      observed: "开发队列范围",
      outsideObserved: "超出MIMIC-IV开发队列范围",
      invalid: "请完整填写所有数值，并确认单位正确且数值处于生理可解释范围。",
      aboveReference: "高于MIMIC-IV内部验证参考阈值（50.8%）。该阈值不是通用临床界值。",
      belowReference: "低于MIMIC-IV内部验证参考阈值（50.8%）。该阈值不是通用临床界值。"
    }
  };

  function renderFields() {
    binaryFields.innerHTML = "";
    numericFields.innerHTML = "";

    model.features.forEach((feature) => {
      if (feature.type === "binary") {
        const item = document.createElement("div");
        item.className = "binary-field";
        item.innerHTML = `
          <span class="binary-label">${feature[language === "en" ? "en" : "zh"]}</span>
          <span class="segmented">
            <input type="radio" id="${feature.id}-no" name="${feature.id}" value="0" ${feature.default === 0 ? "checked" : ""}>
            <label for="${feature.id}-no">${copy[language].no}</label>
            <input type="radio" id="${feature.id}-yes" name="${feature.id}" value="1" ${feature.default === 1 ? "checked" : ""}>
            <label for="${feature.id}-yes">${copy[language].yes}</label>
          </span>`;
        binaryFields.appendChild(item);
      } else {
        const item = document.createElement("div");
        item.className = "number-field";
        const unit = language === "zh" ? feature.unitZh : feature.unit;
        item.innerHTML = `
          <label for="${feature.id}">${feature[language === "en" ? "en" : "zh"]}</label>
          <div class="input-wrap">
            <input
              id="${feature.id}"
              name="${feature.id}"
              type="number"
              inputmode="decimal"
              step="${feature.step}"
              min="${feature.plausible[0]}"
              max="${feature.plausible[1]}"
              value="${feature.default}"
              required
            >
            <span class="unit">${unit}</span>
          </div>
          <p class="field-hint" id="${feature.id}-hint">${copy[language].observed}: ${feature.observed[0]}–${feature.observed[1]}</p>`;
        numericFields.appendChild(item);
      }
    });
  }

  function updateStaticCopy() {
    document.documentElement.lang = language === "en" ? "en" : "zh-CN";
    document.querySelectorAll("[data-copy]").forEach((element) => {
      element.textContent = copy[language][element.dataset.copy];
    });
    languageButton.textContent = language === "en" ? "中文" : "English";
  }

  function collectValues() {
    const values = {};
    let valid = true;
    model.features.forEach((feature) => {
      if (feature.type === "binary") {
        const checked = form.querySelector(`input[name="${feature.id}"]:checked`);
        values[feature.id] = checked ? Number(checked.value) : NaN;
        if (!checked) valid = false;
        return;
      }

      const input = document.getElementById(feature.id);
      const value = Number(input.value);
      const isValid =
        input.value.trim() !== "" &&
        Number.isFinite(value) &&
        value >= feature.plausible[0] &&
        value <= feature.plausible[1];
      input.setAttribute("aria-invalid", String(!isValid));
      valid = valid && isValid;
      values[feature.id] = value;

      const hint = document.getElementById(feature.id + "-hint");
      const outsideObserved = isValid && (value < feature.observed[0] || value > feature.observed[1]);
      hint.classList.toggle("warning", outsideObserved);
      hint.textContent = outsideObserved
        ? copy[language].outsideObserved
        : `${copy[language].observed}: ${feature.observed[0]}–${feature.observed[1]}`;
    });
    return { values, valid };
  }

  function calculate(event) {
    if (event) event.preventDefault();
    const { values, valid } = collectValues();
    formAlert.hidden = valid;
    if (!valid) {
      formAlert.textContent = copy[language].invalid;
      riskValue.textContent = "—";
      riskMeterFill.style.width = "0";
      referenceMessage.hidden = true;
      return;
    }

    const probability = model.calculateRisk(values);
    const percentage = probability * 100;
    riskValue.textContent = percentage.toLocaleString(language === "en" ? "en-US" : "zh-CN", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    }) + "%";
    riskMeterFill.style.width = Math.min(100, Math.max(0, percentage)) + "%";
    referenceMessage.hidden = false;
    referenceMessage.textContent =
      probability >= model.validation.mimic4.threshold
        ? copy[language].aboveReference
        : copy[language].belowReference;
  }

  function resetForm() {
    renderFields();
    calculate();
    window.scrollTo({ top: document.querySelector(".calculator-shell").offsetTop - 90, behavior: "smooth" });
  }

  form.addEventListener("submit", calculate);
  document.getElementById("resetButton").addEventListener("click", resetForm);
  languageButton.addEventListener("click", function () {
    const current = collectValues().values;
    language = language === "en" ? "zh" : "en";
    updateStaticCopy();
    renderFields();
    Object.entries(current).forEach(([id, value]) => {
      const numericInput = document.getElementById(id);
      if (numericInput) numericInput.value = value;
      const binaryInput = form.querySelector(`input[name="${id}"][value="${value}"]`);
      if (binaryInput) binaryInput.checked = true;
    });
    calculate();
  });

  renderFields();
  updateStaticCopy();
  calculate();
})();
