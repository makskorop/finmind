#!/bin/bash

# Отримуємо абсолютний шлях до директорії, де лежить цей скрипт (.md файли поруч)
SRC_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Корінь проекту (на один рівень вище)
ROOT_DIR="$(dirname "$SRC_DIR")"

# Визначаємо цільові директорії для кожного агента
CURSOR_DEST="$ROOT_DIR/.cursor/skills"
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

    # 1. Створюємо піддиректорії для скіла
    mkdir -p "$CURSOR_DEST/$filename" "$CLAUDE_DEST/$filename" "$ANTIGRAVITY_DEST/$filename" "$COPILOT_DEST/$filename"

    # 2. CursorAI: копіюємо як .md
    cp "$file" "$CURSOR_DEST/$filename/SKILL.md"

    # 3. Claude Code: копіюємо як .md
    cp "$file" "$CLAUDE_DEST/$filename/SKILL.md"

    # 4. Antigravity CLI: копіюємо як .md
    cp "$file" "$ANTIGRAVITY_DEST/$filename/SKILL.md"

    # 5. GitHub Copilot: копіюємо як .md
    cp "$file" "$COPILOT_DEST/$filename/SKILL.md"
done

if [ "$found_files" = true ]; then
    echo "✅ Всі файли-копії успішно розгорнуті у відповідні конфігурації!"
else
    echo "⚠️  У директорії не знайдено жодного .md файлу для обробки."
fi