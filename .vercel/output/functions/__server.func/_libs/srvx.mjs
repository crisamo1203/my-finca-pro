import { PassThrough, Readable } from "node:stream";
//#region node_modules/nitro/node_modules/srvx/dist/_chunks/_url.mjs
function getNativeClass(key, current) {
	let C = globalThis[key] || current;
	let P = Object.getPrototypeOf(C);
	while (typeof P === "function" && P.prototype) {
		C = P;
		P = Object.getPrototypeOf(C);
	}
	return globalThis[key] = C;
}
function lazyInherit(target, source, sourceKey) {
	for (const key of [...Object.getOwnPropertyNames(source), ...Object.getOwnPropertySymbols(source)]) {
		if (key === "constructor") continue;
		const targetDesc = Object.getOwnPropertyDescriptor(target, key);
		const desc = Object.getOwnPropertyDescriptor(source, key);
		let modified = false;
		if (desc.get) {
			modified = true;
			desc.get = targetDesc?.get || function() {
				return this[sourceKey][key];
			};
		}
		if (desc.set) {
			modified = true;
			desc.set = targetDesc?.set || function(value) {
				this[sourceKey][key] = value;
			};
		}
		if (!targetDesc?.value && typeof desc.value === "function") {
			modified = true;
			desc.value = function(...args) {
				return this[sourceKey][key](...args);
			};
		}
		if (modified) Object.defineProperty(target, key, desc);
	}
}
//#endregion
//#region node_modules/nitro/node_modules/srvx/dist/_chunks/_utils2.mjs
function isNullBodyStatus(status) {
	status = +status;
	return status < 200 || status === 204 || status === 205 || status === 304;
}
//#endregion
//#region node_modules/nitro/node_modules/srvx/dist/adapters/node.mjs
var kNativeResponse = /* @__PURE__ */ Symbol.for("srvx.nativeResponse");
function isValidStatusText(statusText) {
	for (let i = 0; i < statusText.length; i++) {
		const c = statusText.charCodeAt(i);
		if (c > 255 || c === 127 || c < 32 && c !== 9) return false;
	}
	return true;
}
function withHeaders(init, headers) {
	return {
		status: init?.status,
		statusText: init?.statusText,
		headers
	};
}
function disposeBody(body) {
	if (body instanceof ReadableStream) disposeWebStream(body);
	else if (typeof body?.pipe === "function") if (typeof body.destroy === "function") {
		body.on?.("error", () => {});
		body.destroy();
	} else body.abort?.();
}
var iterableStreams = /* @__PURE__ */ new WeakSet();
function disposeWebStream(stream) {
	if (stream.locked || iterableStreams.has(stream) || getControllerState(stream)?.highWaterMark !== 0) {
		stream.cancel().catch(() => {});
		return;
	}
	const reader = stream.getReader();
	reader.read().catch(() => {});
	setImmediate(() => {
		const controller = getInternalState(stream)?.controller;
		ignoreNextCall(controller, "enqueue");
		ignoreNextCall(controller, "close");
		reader.cancel().catch(() => {});
	});
}
function ignoreNextCall(controller, method) {
	Object.defineProperty(controller, method, {
		configurable: true,
		value: () => {
			delete controller[method];
		}
	});
}
function getInternalState(target) {
	const kState = Object.getOwnPropertySymbols(target).find((s) => s.description === "kState");
	return kState && target[kState];
}
function getControllerState(stream) {
	const controller = getInternalState(stream)?.controller;
	return controller && getInternalState(controller);
}
function iterableToWeb(source) {
	const iterator = source[Symbol.asyncIterator]();
	let cancelled = false;
	const stream = new ReadableStream({
		async pull(controller) {
			let chunk;
			do {
				const { done, value } = await iterator.next();
				if (cancelled) return;
				if (done) {
					controller.close();
					return;
				}
				chunk = value instanceof Uint8Array ? value : Buffer.from(value);
			} while (chunk.byteLength === 0);
			controller.enqueue(chunk);
		},
		async cancel() {
			cancelled = true;
			disposeBody(source);
			await iterator.return?.();
		}
	}, { highWaterMark: 0 });
	iterableStreams.add(stream);
	return stream;
}
var NodeResponse = /* @__PURE__ */ (() => {
	const NativeResponse = getNativeClass(kNativeResponse, globalThis.Response);
	const isBun = !!globalThis.Bun;
	class NodeResponse {
		#body;
		#init;
		#headers;
		#response;
		#derived;
		constructor(body, init) {
			if (init) validateInit(init);
			this.#body = body;
			this.#init = init;
		}
		static [Symbol.hasInstance](val) {
			if (this.prototype === NodeResponse.prototype) return val instanceof NativeResponse;
			return Object.prototype.isPrototypeOf.call(this.prototype, val);
		}
		static json(data, init) {
			const body = JSON.stringify(data);
			if (body === void 0) throw new TypeError("Value is not JSON serializable");
			let headers = init?.headers;
			if (!headers) headers = { "content-type": "application/json" };
			else {
				const merged = new Headers(headers);
				if (!merged.has("content-type")) merged.set("content-type", "application/json");
				headers = merged;
			}
			return new NodeResponse(body, init ? withHeaders(init, headers) : { headers });
		}
		get status() {
			return this.#response?.status || this.#init?.status || 200;
		}
		get statusText() {
			return this.#response?.statusText || this.#init?.statusText || "";
		}
		get headers() {
			if (this.#response) return this.#response.headers;
			if (this.#headers) return this.#headers;
			return this.#headers = new Headers(this.#init?.headers);
		}
		get ok() {
			if (this.#response) return this.#response.ok;
			const status = this.status;
			return status >= 200 && status < 300;
		}
		get _response() {
			if (this.#response) return this.#response;
			let body = this.#body;
			if (body != null && isNullBodyStatus(this.status)) {
				disposeBody(body);
				body = null;
			} else if (body && typeof body.pipe === "function" && !(body instanceof Readable)) {
				const stream = new PassThrough();
				body.pipe(stream);
				const abort = body.abort;
				if (abort) stream.once("close", () => abort());
				body = stream;
			}
			if (typeof body?.[Symbol.asyncIterator] === "function" && !(body instanceof ReadableStream) && !Readable.isDisturbed(body)) body = iterableToWeb(body);
			if (typeof body === "string") this.#derived = { length: Buffer.byteLength(body) };
			else if (body instanceof ArrayBuffer || body instanceof Uint8Array || body instanceof DataView) this.#derived = { length: body.byteLength };
			else if (body instanceof Blob) this.#derived = { length: body.size };
			this.#response = new NativeResponse(body, this.#headers ? withHeaders(this.#init, this.#headers) : this.#init);
			if (isBun && !this.#response.headers.has("content-type") && typeof body === "string") this.#derived.type = "text/plain;charset=UTF-8";
			this.#init = void 0;
			this.#headers = void 0;
			this.#body = void 0;
			return this.#response;
		}
		_withHeaders(headers, nullBody) {
			const body = this.#response ? this.#response.body : this.#body;
			if (nullBody) disposeBody(body);
			const copy = new NodeResponse(nullBody ? null : body, {
				status: this.status,
				statusText: this.statusText,
				headers
			});
			if (!nullBody && this.#derived?.type) copy.#derived = { type: this.#derived.type };
			return copy;
		}
		_toNodeResponse() {
			const status = this.status;
			const statusText = this.statusText;
			let body;
			let contentType;
			let contentLength;
			if (this.#response) {
				body = this.#response.body;
				contentType = this.#derived?.type;
				if (!this.#response.bodyUsed) contentLength = this.#derived?.length;
			} else if (this.#body != null && isNullBodyStatus(status)) disposeBody(this.#body);
			else if (this.#body != null) if (this.#body instanceof ReadableStream) {
				body = this.#body;
				contentType = this.#derived?.type;
			} else if (typeof this.#body === "string") {
				body = this.#body;
				contentType = "text/plain; charset=UTF-8";
				contentLength = Buffer.byteLength(this.#body);
			} else if (this.#body instanceof ArrayBuffer) {
				body = Buffer.from(this.#body);
				contentLength = this.#body.byteLength;
			} else if (this.#body instanceof Uint8Array) {
				body = this.#body;
				contentLength = this.#body.byteLength;
			} else if (this.#body instanceof DataView) {
				body = Buffer.from(this.#body.buffer, this.#body.byteOffset, this.#body.byteLength);
				contentLength = this.#body.byteLength;
			} else if (this.#body instanceof Blob) {
				body = this.#body.stream();
				contentType = this.#body.type;
				contentLength = this.#body.size;
			} else if (typeof this.#body.pipe === "function") body = this.#body;
			else body = this._response.body;
			const headers = [];
			const initHeaders = this.#init?.headers;
			const headerEntries = this.#response?.headers || this.#headers || (initHeaders ? Array.isArray(initHeaders) ? initHeaders : initHeaders?.entries ? initHeaders.entries() : Object.entries(initHeaders) : void 0);
			let hasContentTypeHeader;
			let hasContentLength;
			let hasTransferEncoding;
			if (headerEntries) for (const [key, value] of headerEntries) {
				const lowerKey = typeof key === "string" ? key.toLowerCase() : String(key);
				if (Array.isArray(value)) for (const v of value) headers.push(lowerKey, v);
				else headers.push(lowerKey, value);
				if (lowerKey === "content-type") hasContentTypeHeader = true;
				else if (lowerKey === "content-length") hasContentLength = true;
				else if (lowerKey === "transfer-encoding") hasTransferEncoding = true;
			}
			if (contentType && !hasContentTypeHeader) headers.push("content-type", contentType);
			if (contentLength != null && !hasContentLength && !hasTransferEncoding) headers.push("content-length", String(contentLength));
			this.#init = void 0;
			this.#headers = void 0;
			this.#response = void 0;
			this.#derived = void 0;
			this.#body = void 0;
			return {
				status,
				statusText,
				headers,
				body
			};
		}
	}
	function validateInit(init) {
		const status = init.status;
		if (status !== void 0 && !(status >= 100 && status <= 599)) new NativeResponse(null, { status });
		const statusText = init.statusText;
		if (statusText && !(typeof statusText === "string" && isValidStatusText(statusText))) new NativeResponse(null, { statusText });
	}
	lazyInherit(NodeResponse.prototype, NativeResponse.prototype, "_response");
	Object.setPrototypeOf(NodeResponse, NativeResponse);
	Object.setPrototypeOf(NodeResponse.prototype, NativeResponse.prototype);
	return NodeResponse;
})();
//#endregion
export { NodeResponse };
