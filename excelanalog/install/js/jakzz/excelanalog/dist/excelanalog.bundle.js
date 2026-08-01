this.BX = this.BX || {};
this.BX.jakzz = this.BX.jakzz || {};

(function (exports) {
	'use strict';

	var DEFAULT_ROWS = 4;
	var DEFAULT_COLUMNS = 4;
	var MAX_ROWS = 50;
	var MAX_COLUMNS = 50;

	var activeResize = null;
	var resizeListenersBound = false;

	function createState() {
		return {
			rows: DEFAULT_ROWS,
			columns: DEFAULT_COLUMNS,
			cells: {}
		};
	}

	function getCellKey(row, col) {
		return row + '-' + col;
	}

	function getCellValue(state, row, col) {
		var key = getCellKey(row, col);
		return state.cells[key] != null ? state.cells[key] : '';
	}

	function setCellValue(state, row, col, value) {
		var key = getCellKey(row, col);

		if (String(value).trim() === '') {
			delete state.cells[key];
		} else {
			state.cells[key] = value;
		}
	}

	function getCellHtmlId(uid, row, col) {
		return 'cell-' + uid + '-' + row + '-' + col;
	}

	function removeOutOfBoundsCells(state) {
		Object.keys(state.cells).forEach(function (key) {
			var parts = key.split('-');
			var row = Number(parts[0]);
			var col = Number(parts[1]);

			if (row > state.rows || col > state.columns) {
				delete state.cells[key];
			}
		});
	}

	function getColumnName(index) {
		var name = '';

		while (index >= 0) {
			var remainder = index % 26;
			name = String.fromCharCode(65 + remainder) + name;
			index = Math.floor(index / 26) - 1;
		}

		return name;
	}

	function getDefaultData() {
		return {
			rows: DEFAULT_ROWS,
			columns: DEFAULT_COLUMNS,
			cells: {}
		};
	}

	function clampSize(value, fallback, max) {
		var number = Number(value);
		if (!isFinite(number) || number < 1) {
			return fallback;
		}
		return Math.min(max, Math.floor(number));
	}

	function clamp(value, min, max) {
		return Math.max(min, Math.min(max, value));
	}

	function loadTable(instance) {
		var data;

		try {
			data = instance.hiddenInput.value
				? JSON.parse(instance.hiddenInput.value)
				: getDefaultData();
		} catch (error) {
			console.error('Ошибка при загрузке таблицы:', error);
			data = getDefaultData();
		}

		instance.state.rows = clampSize(data.rows, DEFAULT_ROWS, MAX_ROWS);
		instance.state.columns = clampSize(data.columns, DEFAULT_COLUMNS, MAX_COLUMNS);
		instance.state.cells =
			data.cells && !Array.isArray(data.cells) && typeof data.cells === 'object'
				? data.cells
				: {};
	}

	function saveTable(instance) {
		if (!instance.hiddenInput) {
			console.error('Не найден hidden input');
			return false;
		}

		try {
			instance.hiddenInput.value = JSON.stringify({
				rows: instance.state.rows,
				columns: instance.state.columns,
				cells: instance.state.cells
			});
			return true;
		} catch (error) {
			console.error('Ошибка сохранения состояния таблицы:', error);
			return false;
		}
	}

	function updateCellDelayed(instance, row, col, value) {
		clearTimeout(instance.saveTimeout);

		instance.saveTimeout = setTimeout(function () {
			setCellValue(instance.state, row, col, value);
			saveTable(instance);
		}, 300);
	}

	function getCellSize() {
		var styles = getComputedStyle(document.documentElement);

		return {
			width: parseInt(styles.getPropertyValue('--excel-cell-width'), 10) || 30,
			height: parseInt(styles.getPropertyValue('--excel-cell-height'), 10) || 30
		};
	}

	function setActiveResize(data) {
		activeResize = data;
	}

	function clearActiveResize() {
		activeResize = null;
	}

	function addResizeHandle(instance) {
		var existingHandle = instance.spreadsheet.querySelector('.excel-resize-handle');
		if (existingHandle) {
			existingHandle.remove();
		}

		var handle = document.createElement('div');
		handle.classList.add('excel-resize-handle');
		handle.setAttribute('contenteditable', 'false');

		handle.addEventListener('mousedown', function (event) {
			event.preventDefault();

			var rect = handle.getBoundingClientRect();

			setActiveResize({
				instance: instance,
				startX: rect.left,
				startY: rect.top,
				startRows: instance.state.rows,
				startColumns: instance.state.columns,
				addRows: 0,
				addColumns: 0
			});

			instance.preview.style.display = 'block';
		});

		instance.spreadsheet.appendChild(handle);
	}

	function onMouseMove(event) {
		if (!activeResize) {
			return;
		}

		var instance = activeResize.instance;
		var wrapperRect = instance.wrapper.getBoundingClientRect();
		var preview = instance.preview;
		var mouseX = event.clientX - wrapperRect.left;
		var mouseY = event.clientY - wrapperRect.top;

		preview.style.left = '0px';
		preview.style.top = '0px';
		preview.style.width = Math.max(0, mouseX) + 'px';
		preview.style.height = Math.max(0, mouseY) + 'px';

		var cellSize = getCellSize();
		activeResize.addColumns = Math.floor((event.clientX - activeResize.startX) / cellSize.width);
		activeResize.addRows = Math.floor((event.clientY - activeResize.startY) / cellSize.height);
	}

	function onMouseUp() {
		if (!activeResize) {
			return;
		}

		var instance = activeResize.instance;

		instance.state.rows = clamp(activeResize.startRows + activeResize.addRows, 1, MAX_ROWS);
		instance.state.columns = clamp(
			activeResize.startColumns + activeResize.addColumns,
			1,
			MAX_COLUMNS
		);

		instance.preview.style.display = 'none';
		removeOutOfBoundsCells(instance.state);
		saveTable(instance);
		renderTable(instance);
		clearActiveResize();

		document.dispatchEvent(
			new CustomEvent('excelanalog:tablechanged', {
				detail: { uid: instance.uid }
			})
		);
	}

	function bindGlobalResizeListeners() {
		if (resizeListenersBound) {
			return;
		}

		document.addEventListener('mousemove', onMouseMove);
		document.addEventListener('mouseup', onMouseUp);
		resizeListenersBound = true;
	}

	function getDisplayValue(instance, row, col) {
		if (row === 0 && col === 0) {
			return '';
		}
		if (row === 0) {
			return getColumnName(col - 1);
		}
		if (col === 0) {
			return String(row);
		}
		return getCellValue(instance.state, row, col);
	}

	function renderTable(instance) {
		var tableBody = instance.tableBody;

		if (!instance.inputBound) {
			tableBody.addEventListener('input', function (event) {
				var cell = event.target;

				if (!cell.classList || !cell.classList.contains('excel-cell')) {
					return;
				}

				var row = Number(cell.getAttribute('data-row'));
				var col = Number(cell.getAttribute('data-col'));

				if (!isFinite(row) || !isFinite(col) || row < 1 || col < 1) {
					return;
				}

				setCellValue(instance.state, row, col, cell.textContent);
				updateCellDelayed(instance, row, col, cell.textContent);
			});
			instance.inputBound = true;
		}

		var existingHandle = instance.spreadsheet.querySelector('.excel-resize-handle');
		if (existingHandle) {
			existingHandle.remove();
		}

		tableBody.innerHTML = '';

		for (var row = 0; row <= instance.state.rows; row++) {
			var tr = document.createElement('tr');

			for (var col = 0; col <= instance.state.columns; col++) {
				var cell = document.createElement('td');
				cell.id = getCellHtmlId(instance.uid, row, col);
				cell.classList.add('excel-cell');
				cell.setAttribute('data-row', String(row));
				cell.setAttribute('data-col', String(col));

				if (row === 0 || col === 0) {
					cell.classList.add('excel-header-cell');
					cell.contentEditable = 'false';
				} else {
					cell.contentEditable = 'true';
				}

				cell.textContent = getDisplayValue(instance, row, col);
				tr.appendChild(cell);
			}

			tableBody.appendChild(tr);
		}

		addResizeHandle(instance);
	}

	function addListenerClearTable(instance) {
		if (instance.clearBound) {
			return;
		}

		instance.clearButton.addEventListener('click', function (event) {
			event.preventDefault();

			var confirmMessage = instance.wrapper.getAttribute('data-excel-clear-confirm');
			if (confirmMessage && !window.confirm(confirmMessage)) {
				return;
			}

			instance.state.rows = DEFAULT_ROWS;
			instance.state.columns = DEFAULT_COLUMNS;
			instance.state.cells = {};

			saveTable(instance);
			renderTable(instance);
		});

		instance.clearBound = true;
	}

	BX.jakzz = BX.jakzz || {};
	BX.jakzz.excelanalog = BX.jakzz.excelanalog || {};

	BX.ready(function () {
		var wrappers = document.querySelectorAll('.excel-table-wrapper[data-excel-table="Y"]');

		Array.prototype.forEach.call(wrappers, function (wrapper) {
			if (wrapper.getAttribute('data-excel-initialized') === 'Y') {
				return;
			}

			wrapper.setAttribute('data-excel-initialized', 'Y');
			BX.jakzz.excelanalog.init(wrapper);
		});
	});

	BX.jakzz.excelanalog.init = function (wrapper) {
		if (!wrapper) {
			return;
		}

		try {
			var instance = {
				uid: wrapper.getAttribute('data-excel-uid') || '',
				wrapper: wrapper,
				spreadsheet: wrapper.querySelector('.excel-spreadsheet'),
				tableBody: wrapper.querySelector('.excel-table-body'),
				clearButton: wrapper.querySelector('.excel-clear-button'),
				preview: wrapper.querySelector('.excel-resize-preview'),
				hiddenInput: wrapper.querySelector('.excel-table-value'),
				state: createState(),
				saveTimeout: null,
				inputBound: false,
				clearBound: false
			};

			if (
				!instance.spreadsheet ||
				!instance.tableBody ||
				!instance.clearButton ||
				!instance.preview ||
				!instance.hiddenInput
			) {
				console.error('ExcelAnalog: неполная разметка свойства');
				return;
			}

			bindGlobalResizeListeners();
			loadTable(instance);
			renderTable(instance);
			addListenerClearTable(instance);
		} catch (error) {
			console.error('Ошибка при инициализации таблицы:', error);
		}
	};

	exports.renderTable = renderTable;
	exports.loadTable = loadTable;
	exports.saveTable = saveTable;
})(this.BX.jakzz.excelanalog = this.BX.jakzz.excelanalog || {});
