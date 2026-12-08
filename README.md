# dsh-go-plugin-alias

**[简体中文](README.zh.md)** | English

A native panel for the **DSH Go** Android app: see all your plugins at a glance, toggle them, give them Chinese aliases, and keep dangerous ones from being switched off.

> **Works only on the DSH Go phone app.** It is a dsh-go native plugin (a panel), not a Harness Web UI / Cordis plugin.

> **⚠️ AI-generated.** This plugin was designed, written and tested end-to-end by an AI agent (DeepSeek Harness running inside DSH Go on Android) together with its user. It has not been independently audited. Read the source before installing — it is a single ~660-line file.

---

## What it does **not** do

This is the most common misunderstanding, so read this first:

| Misconception | Reality |
|---|---|
| ❌ Renames plugin packages | **No.** Never touches any plugin's `package.json` or package name |
| ❌ Changes the name shown in **Settings → Plugins** | **No.** That name comes from the plugin's own `dshGo.title`; no external plugin can change it |
| ❌ Uninstalls plugins | **No.** Only toggles enable/disable; never deletes files |

**What it actually writes**: one local alias table

```
$DSH_HOME/cache/local-alias/aliases.json
```

Just a mapping from package name to whatever you want to call it:

```json
{ "dsh-go-api-balance": "My balance", "dsh-context": "Context insight" }
```

So **inside this panel** you see your aliases; in the **app's plugin page** you still see the original names. The two are independent.

---

## Features

- **One-line-per-plugin list** with a colored card: green = enabled, red = disabled
- **Rename**: type a name and tap Save. Save it empty to restore the default
- **Toggle**: enable/disable takes effect immediately and the list refreshes right away
- **Disabled plugins stay put** — they don't jump to the bottom or disappear
- **Uninstalled plugins disappear** automatically (checked against `profile.dependencies`, not just `node_modules`)
- **Dangerous plugins are protected** — no disable button, and the handler refuses too
- **Official `@deepseek-ai/*` packages are excluded** — disabling them can stop the app from starting

## Installation

**From npm (recommended):**

```sh
dsh plugin --profile web add dsh-go-plugin-alias
```

**From source:**

```sh
git clone https://github.com/NIKHELLTNT/dsh-go-plugin-alias.git \
  ~/.dsh/dsh-go/plugins/dsh-go-plugin-alias

dsh plugin --profile web add ~/.dsh/dsh-go/plugins/dsh-go-plugin-alias
```

Then restart the engine once (**Settings → Engine → Restart**) so the new code loads.

### Where to find it

- Conversation details → **Plugins** tab
- or **All features** → search "简单插件管理"

## Slash commands

Works in chat without opening the panel, costs no tokens:

```
/alias list                          list every plugin and alias
/alias <pkg> <name>                  rename one plugin
/alias <pkg>                         restore the default name
```

## Protected plugins

Some plugins must never be disabled — the engine breaks and only a restart recovers.

| Plugin | If disabled |
|---|---|
| `billion-context` | Its compaction gate is removed; conversations can no longer be sent |
| `dsh-llm-deepseek` | No model available |
| `dsh-agent` | The agent cannot run |

Add your own to `GUARDED` in `lib/index.js` if you discover more.

## Requirements

- **dsh-go app** with a dsh-go bridge (the local engine has one built in)
- **DSH engine** `>=0.2.1-rc.2`

## Data & privacy

Reads and writes two local files only. **No network access.**

| File | Contents |
|---|---|
| `~/.dsh/cache/local-alias/aliases.json` | Your aliases |
| `~/.dsh/cache/local-alias/known.json` | Plugin list order (so toggling never reorders) |

Aliases of uninstalled plugins are cleaned up automatically.

## Uninstall

```sh
dsh plugin --profile web remove dsh-go-plugin-alias
rm -rf ~/.dsh/dsh-go/plugins/dsh-go-plugin-alias
```

Drop the last line if you also want to delete your aliases.

## Maintenance

This is a personal tool shared **as-is**. I don't plan to maintain it.

Feel free to fork, modify, fix or extend it — that's what the MIT license is for. Issues are disabled on purpose: no one will triage them, so don't file expecting a fix. If you hit a bug, fix it in your fork.

## License

MIT — see [LICENSE](LICENSE).
