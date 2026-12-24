// 申請データのフォーム: 申請状況に合わせて、入力できる項目と選べる状況を切り替える。
// ほかの状況 (受付済、差戻し、却下、承認) は、フロー「新規申請」が書き込む。
var CatalogApplicationForm = window.CatalogApplicationForm || {};
window.CatalogApplicationForm = CatalogApplicationForm;

(function () {
  "use strict";
  const NEW = 128440000; // 新規
  const DRAFT = 128440001; // 下書き
  const APPLIED = 128440002; // 申請中
  const RETURNED = 128440004; // 差戻し
  const EDITABLE = [null, NEW, DRAFT, RETURNED];
  const FIELDS = ["yu_title", "yu_overview", "yu_referenceimage", "yu_manual", "yu_approver", "yu_catalogitem"];
  const CREATE = 1; // フォームの種類: 作成

  function refresh(form) {
    const status = form.getAttribute("yu_applicationstatus");
    const creating = form.ui.getFormType() === CREATE;
    const saved = creating ? null : status.getValue();
    // 作成では、既定値の「新規」を「申請中」に置き換える (保存すると承認が始まる)
    const current = !creating ? saved : status.getValue() === DRAFT ? DRAFT : APPLIED;
    const editing = EDITABLE.includes(saved);
    const control = form.getControl("yu_applicationstatus");
    control.clearOptions();
    status.getOptions()
      .filter((option) => option.value === saved || (editing && [DRAFT, APPLIED].includes(option.value)))
      .forEach((option) => control.addOption(option));
    status.setValue(current); // 選択肢を作り直すと値が消えるため、最後に設定する
    control.setDisabled(!editing);
    FIELDS.forEach((name) => {
      const field = form.getControl(name);
      if (field) {
        field.setDisabled(!editing);
      }
    });
  }

  CatalogApplicationForm.onLoad = function (context) {
    const form = context.getFormContext();
    form.data.entity.addOnPostSave(() => refresh(form));
    refresh(form);
  };
})();
