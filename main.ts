import { App, Plugin, PluginSettingTab, Setting, AbstractInputSuggest } from 'obsidian';

interface JohnsHompageSettings {
	file: string | null;
}

const DEFAULT_SETTINGS: JohnsHompageSettings = {
	file: null,
}

function isRunning(checking: boolean, x: unknown): x is string {
	return !checking
}

export default class JohnsHompage extends Plugin {
	settings: JohnsHompageSettings;


	async onload() {
		await this.loadSettings();

		this.addRibbonIcon('home', 'Homepage', () => {
			if (this.settings.file) {
				this.openHomepage(this.settings.file)
			}
		})


		// This adds a settings tab so the user can configure various aspects of the plugin
		this.addSettingTab(new SettingsTab(this.app, this));



		this.addCommand({
			id: 'openhomepage',
			name: 'Open Homepage',
			checkCallback: (checking) => {
				if (!isRunning(checking, this.settings.file)) {
					if (!this.settings.file) {
						return false
					}
					return true
				}

				this.openHomepage(this.settings.file)
			}
		})
	}

	private openHomepage(file: string) {
		this.app.workspace.openLinkText(file, "")
	}


	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}


class SettingsTab extends PluginSettingTab {
	plugin: JohnsHompage;

	constructor(app: App, plugin: JohnsHompage) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;

		containerEl.empty();


		// Usage in the settings tab:
		new Setting(containerEl)
			.setName('File')
			.setDesc('Which file should be used as your homepage?')
			.addSearch(search => {
				search
					.setPlaceholder('Example: homepage/whatever')
					.setValue(this.plugin.settings.file ?? '')
					.onChange(async (value) => {
						this.plugin.settings.file = value;
					});

				new FileSuggest(this.app, search.inputEl, async () => {
					await this.plugin.saveSettings();
				});
			});
	}
}

class FileSuggest extends AbstractInputSuggest<string> {
	private files: string[];

	constructor(app: App, private inputEl: HTMLInputElement, private onSave: (fil: string) => void) {
		super(app, inputEl);
		this.files = this.app.vault.getMarkdownFiles().map(file => file.path);
	}

	getSuggestions(inputStr: string): string[] {
		const inputLower = inputStr.toLowerCase();
		return this.files.filter(file =>
			file.toLowerCase().includes(inputLower)
		);
	}

	renderSuggestion(file: string, el: HTMLElement): void {
		el.createEl("div", { text: file });
	}

	selectSuggestion(file: string): void {
		this.inputEl.value = file;
		const event = new Event('input');
		this.inputEl.dispatchEvent(event);

		this.onSave(file)
		this.close();
	}
}


