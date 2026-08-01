import {
	clearActiveResize,
	getActiveResize,
} from "./resizeState.js";
import { getCellSize } from "./resizeUtils.js";
import { removeOutOfBoundsCells } from "../table/cell.js";
import { MAX_COLUMNS, MAX_ROWS } from "../state.js";
import { saveTable } from "../network/api.js";
import { renderTable } from "../table/renderTable.js";

let listenersBound = false;

export function bindGlobalResizeListeners() {
	if (listenersBound) {
		return;
	}

	document.addEventListener("mousemove", onMouseMove);
	document.addEventListener("mouseup", onMouseUp);
	listenersBound = true;
}

function onMouseMove(event) {
	const resize = getActiveResize();
	if (!resize) {
		return;
	}

	const instance = resize.instance;
	const wrapperRect = instance.wrapper.getBoundingClientRect();
	const preview = instance.preview;

	const mouseX = event.clientX - wrapperRect.left;
	const mouseY = event.clientY - wrapperRect.top;

	preview.style.left = "0px";
	preview.style.top = "0px";
	preview.style.width = `${Math.max(0, mouseX)}px`;
	preview.style.height = `${Math.max(0, mouseY)}px`;

	const cellSize = getCellSize();
	const deltaX = event.clientX - resize.startX;
	const deltaY = event.clientY - resize.startY;

	resize.addColumns = Math.floor(deltaX / cellSize.width);
	resize.addRows = Math.floor(deltaY / cellSize.height);
}

function onMouseUp() {
	const resize = getActiveResize();
	if (!resize) {
		return;
	}

	const instance = resize.instance;

	instance.state.rows = clamp(
		resize.startRows + resize.addRows,
		1,
		MAX_ROWS
	);
	instance.state.columns = clamp(
		resize.startColumns + resize.addColumns,
		1,
		MAX_COLUMNS
	);

	instance.preview.style.display = "none";

	removeOutOfBoundsCells(instance.state);
	saveTable(instance);
	renderTable(instance);
	clearActiveResize();

	document.dispatchEvent(
		new CustomEvent("excelanalog:tablechanged", {
			detail: { uid: instance.uid },
		})
	);
}

function clamp(value, min, max) {
	return Math.max(min, Math.min(max, value));
}
