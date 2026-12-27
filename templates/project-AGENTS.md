# Project Agent Instructions | تعليمات وكلاء الذكاء الاصطناعي للمشروع

> **Usage / الاستخدام:** Copy this file to the root of any target repository as `AGENTS.md` to enforce the `GS-Agent-Skills` standards (`P-001`–`P-029`).
> انسخ هذا الملف إلى جذر أي مستودع مستهدف باسم `AGENTS.md` لتطبيق معايير مكتبة `GS-Agent-Skills`.

---

## 1. Scope & Repository Identity | تحديد النطاق وهوية المستودع
- Before changing anything, prove the repository root (`git rev-parse --show-toplevel`), current branch (`git branch --show-current`), and remote (`git remote -v`).
- List the exact file paths in scope before proposing or applying edits. Stop immediately if repository identity or scope is ambiguous.
- *الشرح:* قبل تعديل أي ملف، أثبت مسار جذر المستودع والفرع والـ remote وحدد المسارات المستهدفة بدقة؛ وتوقف فوراً عند أي التباس.

## 2. Default Operating Mode (P-004) | وضع التشغيل الافتراضي
- Operate in **READ-ONLY** mode by default (inspection, analysis, standards comparison, and planning).
- Require explicit, task-specific user approval before creating/editing files, installing dependencies, staging/committing, branching, pushing, merging, deleting, or deploying.
- *الشرح:* الوضع الافتراضي هو القراءة والتحليل فقط؛ أي عملية تعديل أو نشر أو تغيير في Git تتطلب تفويضاً صريحاً ومحدداً.

## 3. Active Engineering Skills | المهارات الهندسية المفعّلة
Load and follow the matching skill from `~/.claude/skills/<name>/SKILL.md` (Claude Code) or from `skills/<name>/SKILL.md` when working inside the skills repository:
- **`verification-first-engineering` (P-001–P-009):** Require reproducible command/test evidence before claiming completion; isolate deterministic tests and structure diagnostics.
- **`project-isolation` (P-010–P-014):** Keep work inside declared repository boundaries, clean feature branches, and project-local environments.
- **`secure-engineering-workflows` (P-015–P-019):** Keep secrets out of code/logs, validate untrusted input at boundaries, audit dependencies, and preserve security controls.
- **`release-and-rollback-safety` (P-020–P-024):** Verify the exact release artifact, use reversible expand/contract migrations, and write a tested rollback plan before deployment.
- **`api-contract-evolution` (P-025–P-029):** Identify consumers, classify changes (`additive`/`compatible`/`breaking`), enforce deprecation windows, and verify with consumer contract tests.
- *الشرح:* اقرأ المهارة المطابقة من مجلد المهارات العام قبل التنفيذ لضمان الالتزام بالمبادئ من `P-001` إلى `P-029`.

## 4. Security & Integrity Boundaries | الحدود الأمنية وسلامة البناء
- Never print secret values, tokens, or credentials into code, logs, or completion reports (cite file path and line only).
- Never disable linters, type checks, security rules, or TLS verification to make a build or test pass.
- *الشرح:* يُمنع كشف الأسرار في المخرجات أو تعطيل فحوصات الجودة والأمان لتمرير البناء.

## 5. Verification & Mandatory Completion Report (P-009) | التحقق وتقرير الإنجاز الإلزامي
End every task with a structured status block using **only** these five labels:
- `PASS`: `<verified behavior + exact command executed and output evidence>`
- `FAIL`: `<unresolved issue + six-field diagnostic: severity, location, root cause, evidence, reproduction, resolution>`
- `NOT VERIFIED`: `<untested paths + reason they could not be executed>`
- `BLOCKED`: `<work that could not start + exact blocker>`
- `NOT APPLICABLE`: `<checks that do not apply + reason>`

> **Rule:** An unexecuted check is always `NOT VERIFIED`, never `PASS`.
> *الشرح:* اختم كل مهمة بالتصنيف الخماسي أعلاه مدعوماً بالأدلة الفعلية؛ أي فحص لم يُنفذ يُسجل كـ `NOT VERIFIED` ولا يُكتب `PASS` أبداً.
