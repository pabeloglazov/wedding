/* Shared by the standalone editors and rounds embedded in /mix/. */
window.PBFlow = (() => {
  async function join(code, err, ready, ref) {
    const show = msg => { if (err) err.textContent = msg; };
    if (!/^\d{6}$/.test(code)) return show('Код состоит из 6 цифр');
    show('');
    try {
      if (!await ready) throw new Error('offline');
      const v = (await ref('codes/' + code).once('value')).val();
      // Older quiz and fact records have only g and t.
      const game = v && (v.k || 'quiz');
      if (!v || !v.g || !['quiz', 'fact', 'bingo', 'svoya', 'mix'].includes(game)) {
        return show('Игра с таким кодом не найдена');
      }
      location.replace('../' + game + '/?view=play&g=' + encodeURIComponent(v.g));
    } catch (_) {
      show('Нет связи, попробуйте ещё раз');
    }
  }

  let saving = false;
  async function toMix(btn, getConfig, flush, toast, kind, pick) {
    if (saving) return;
    const c = getConfig();
    if (c.isDemo) return toast('Для микса создайте свою игру в редакторе');
    const original = btn.innerHTML;
    saving = btn.disabled = true;
    btn.textContent = 'Сохраняем…';
    let timer;
    try {
      const pending = flush();
      const snapshot = JSON.stringify(c);
      const limit = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('timeout')), 20000);
      });
      if (!await Promise.race([pending, limit])) throw new Error('not saved');
      if (!btn.isConnected) return;
      if (snapshot !== JSON.stringify(getConfig())) {
        return toast('Игра изменилась во время сохранения. Повторите переход в микс.');
      }
      location.href = '../mix/?from=' + kind + ':' + encodeURIComponent(c.id) +
        (pick ? '&pick=' + encodeURIComponent(pick) : '');
    } catch (_) {
      toast('Сохранение не подтверждено. Проверьте связь и повторите переход в микс.');
    } finally {
      clearTimeout(timer);
      saving = btn.disabled = false;
      btn.innerHTML = original;
    }
  }
  return { join, toMix };
})();
