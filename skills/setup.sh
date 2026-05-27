#!/bin/bash

# Отримуємо абсолютний шлях до директорії, де лежить цей скрипт (.md файли поруч)
SRC_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Корінь проекту (на один рівень вище)
ROOT_DIR="$(dirname "$SRC_DIR")"

# Визначаємо цільові директорії для кожного агента
CURSOR_DEST="$ROOT_DIR/.cursor/rules"
CLAUDE_DEST="$ROOT_DIR/.claude/skills"
ANTIGRAVITY_DEST="$ROOT_DIR/.agent/skills"
COPILOT_DEST="$ROOT_DIR/.github/skills"

# Створюємо цільові папки, якщо вони ще не існують
mkdir -p "$CURSOR_DEST" "$CLAUDE_DEST" "$ANTIGRAVITY_DEST" "$COPILOT_DEST"

echo "🔄 Починаємо генерацію та розподіл скілів для AI-агентів..."

# Флаг для перевірки наявності файлів
found_files=false

# Ітеруємося по всіх .md файлах у поточній директорії
for file in "$SRC_DIR"/*.md; do
    # Перевірка на випадок, якщо папка порожня
    [ -e "$file" ] || continue
    found_files=true

    # Отримуємо чистое ім'я файлу без шляху та розширення
    filename=$(basename "$file" .md)

    echo "  📄 Обробка скіла: $filename.md"

    # 1. CursorAI: вимагає розширення .mdc всередині .cursor/rules/
    cp "$file" "$CURSOR_DEST/$filename.mdc"

    # 2. Claude Code: копіюємо як .md
    cp "$file" "$CLAUDE_DEST/$filename.md"

    # 3. Antigravity CLI: копіюємо як .md
    cp "$file" "$ANTIGRAVITY_DEST/$filename.md"

    # 4. GitHub Copilot: копіюємо як .md
    cp "$file" "$COPILOT_DEST/$filename.md"
done

if [ "$found_files" = true ]; then
    echo "✅ Всі файли-копії успішно розгорнуті у відповідні конфігурації!"
else
    echo "⚠️  У директорії не знайдено жодного .md файлу для обробки."
fi