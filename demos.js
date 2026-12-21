(() => {
  'use strict';

  // Only the choices are persisted, so a language change keeps the same example.
  const draft = { a: true, b: false, retry: null };
  const answer = { recipient: false, menu: true };
  let linked = false;

  window.initDemos = function initDemos(lang) {
    const t = (ko, en) => lang === 'en' ? en : ko;
    const check = (key, checked, label) =>
      `<label class="jy-x-option"><input type="checkbox" value="${key}" ${checked ? 'checked' : ''}><span>${label}</span></label>`;
    const action = (key, label, primary = false) =>
      `<button type="button" data-choice="${key}" class="jy-x-btn${primary ? ' jy-x-primary' : ''}">${label}</button>`;
    const result = (tone, heading, detail) =>
      `<strong class="jy-x-verdict" data-tone="${tone}">${heading}</strong><span>${detail}</span>`;

    function mount(id, title, controls, evaluate, change, click) {
      const root = document.getElementById('demo-' + id);
      if (!root) return;
      root.innerHTML = `
        <div class="jy-x" role="group" aria-labelledby="jy-x-${id}">
          <div class="jy-x-head">
            <strong id="jy-x-${id}">${title}</strong>
            <span>${t('간소화한 예시 · 외부 호출 없음', 'Simplified example · No external calls')}</span>
          </div>
          <div class="jy-x-grid">
            <div class="jy-x-input">${controls}</div>
            <div class="jy-x-result">
              <div class="jy-x-output" role="status" aria-atomic="true" tabindex="-1"></div>
              <div class="jy-x-actions"></div>
            </div>
          </div>
        </div>`;
      const output = root.querySelector('.jy-x-output');
      const buttons = root.querySelector('.jy-x-actions');
      function update() {
        const [description, actions = ''] = evaluate();
        output.innerHTML = description;
        buttons.innerHTML = actions;
      }
      root.onchange = change ? (event) => {
        change(event.target);
        update();
      } : null;
      root.onclick = click ? (event) => {
        const button = event.target.closest('button[data-choice]');
        if (!button || !root.contains(button)) return;
        const choice = button.dataset.choice;
        click(choice);
        update();
        const next = buttons.querySelector('button');
        if (next && next.dataset.choice === choice) next.focus({ preventScroll: true });
        else output.focus({ preventScroll: true });
      } : null;
      update();
    }

    mount('klink', t('비교 답변에 두 조문이 모두 있나요?', 'Does the comparison cite both clauses?'),
      `<span class="jy-x-caption">${t('초안의 인용 · 같은 판본', 'Draft citations · Same revision')}</span>
       <div class="jy-x-pair">
         ${check('a', draft.a, t('조문 A', 'Clause A'))}
         ${check('b', draft.b, t('조문 B', 'Clause B'))}
       </div>`,
      () => {
        const missing = [!draft.a && 'A', !draft.b && 'B'].filter(Boolean);
        const count = 2 - missing.length;
        const both = draft.retry === 'add' || count === 2;
        if (draft.retry !== null) {
          const verdict = both
            ? result('ok', t('재작성 통과 · 2/2', 'Rewrite passed · 2/2'),
              t('빠진 인용을 보완했습니다. 두 조문이 모두 있습니다.', 'The revised answer includes both citations.'))
            : result('warn', t(`답변 보류 · ${count}/2`, `Answer withheld · ${count}/2`),
              t('한 번 다시 쓴 뒤에도 인용이 빠져 답변을 보류합니다.', 'A citation is still missing after one rewrite.'));
          return [verdict, action('reset', t('초안으로 돌아가기', 'Back to draft'))];
        }
        if (both) return [result('ok', t('초안 통과 · 2/2', 'Draft passed · 2/2'),
          t('두 조문을 모두 인용해 다시 쓸 필요가 없습니다.', 'Both clauses are cited. No rewrite is needed.'))];
        const absent = missing.join(' · ');
        return [
          result('warn', t(`인용 누락 · ${count}/2`, `Missing citation · ${count}/2`),
            t(`조문 ${absent} 인용이 빠졌습니다. 한 번 다시 쓴 결과를 선택하세요.`,
              `Missing ${absent}. Choose the outcome of one rewrite.`)),
          action('add', t('인용 보완', 'Add citations'), true) + action('skip', t('누락 유지', 'Still missing'))
        ];
      },
      (input) => {
        if (input.value === 'a' || input.value === 'b') draft[input.value] = input.checked;
        draft.retry = null;
      },
      (choice) => { draft.retry = choice === 'reset' ? null : choice; }
    );

    const role = (value, selected, label) =>
      `<label class="jy-x-option"><input type="radio" name="jy-x-role" value="${value}" ${selected ? 'checked' : ''}><span>${label}</span></label>`;
    mount('kdic', t('같은 메뉴를 누구에게 안내할까요?', 'Who should see this menu?'),
      `<div class="jy-x-pair" role="radiogroup" aria-label="${t('질문자', 'User role')}">
         ${role('sender', !answer.recipient, t('송금인', 'Sender'))}
         ${role('recipient', answer.recipient, t('수취인', 'Recipient'))}
       </div>
       ${check('menu', answer.menu, t('답변에 ‘채무잔액 확인’ 포함', 'Include “Check debt balance”'))}`,
      () => {
        const pass = answer.recipient === answer.menu;
        const verdict = pass ? t('항목 통과', 'Check passed') : t('항목 실패', 'Check failed');
        const rule = answer.recipient ? t('필수 메뉴', 'Required') : t('금지 메뉴', 'Prohibited');
        const detail = answer.recipient
          ? (answer.menu ? t('수취인에게 필요한 메뉴가 포함됐습니다.', 'The recipient sees the required menu.')
            : t('수취인에게 필요한 메뉴가 빠졌습니다.', 'The recipient’s required menu is missing.'))
          : (answer.menu ? t('송금인에게 수취인용 메뉴를 안내했습니다.', 'The sender sees a recipient-only menu.')
            : t('송금인 답변에서 수취인용 메뉴를 제외했습니다.', 'The recipient-only menu is absent for the sender.'));
        return [result(pass ? 'ok' : 'warn', `${verdict} · ${rule}`, detail) +
          `<small>${t('출처 일치 · 본문 항목 1개만 평가', 'Source matched · One content rule checked')}</small>`];
      },
      (input) => {
        if (input.value === 'menu') answer.menu = input.checked;
        else answer.recipient = input.value === 'recipient';
      }
    );

    mount('drug', t('저장된 결과가 왜 조회되지 않을까요?', 'Why is a saved result missing?'),
      `<div class="jy-x-record"><b>PostgreSQL</b><span>${t('대상 T01 · 결과 R07', 'Target T01 · Result R07')}</span></div>
       <div class="jy-x-record"><b>Neo4j</b><span class="jy-x-link"></span></div>`,
      () => {
        const root = document.getElementById('demo-drug');
        root.querySelector('.jy-x-link').textContent = linked
          ? t('T01 → R07 연결됨', 'T01 → R07 linked') : t('T01과 R07 연결 누락', 'T01 and R07 unlinked');
        return [
          linked
            ? result('ok', t('API 조회 · 1건', 'API lookup · 1 result'),
              t('대상 T01을 조회하면 결과 R07이 반환됩니다.', 'Looking up T01 now returns result R07.'))
            : result('warn', t('API 조회 · 0건', 'API lookup · 0 results'),
              t('결과 R07은 저장돼 있지만 대상 T01과 연결되지 않았습니다.', 'Result R07 exists, but has no link to T01.')),
          action('link', linked ? t('처음 상태로', 'Reset example') : t('연결 복구 후 조회', 'Restore link and query'), !linked)
        ];
      }, null, () => { linked = !linked; }
    );
  };
})();
