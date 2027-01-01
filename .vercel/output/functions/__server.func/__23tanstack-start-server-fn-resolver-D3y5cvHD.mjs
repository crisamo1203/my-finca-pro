//#region node_modules/.nitro/vite/services/ssr/assets/__23tanstack-start-server-fn-resolver-D3y5cvHD.js
var manifest = {
	"0876212237d4bed08a8f0807a52d21bcb297c7988e5d89e92b918f2418db2682": {
		functionName: "crearUsuario_createServerFn_handler",
		importer: () => import("./_ssr/usuarios.functions-DVatDWrQ.mjs")
	},
	"2e7d4de4d12e3a489f09a715dae30130e6bbefb367da9168dbad787a1b99e177": {
		functionName: "editarUsuario_createServerFn_handler",
		importer: () => import("./_ssr/usuarios.functions-DVatDWrQ.mjs")
	},
	"fa8b018d25091808e4557cd85750b8f301c3f468d03885c39366e0201ab2cad4": {
		functionName: "listUsuarios_createServerFn_handler",
		importer: () => import("./_ssr/usuarios.functions-DVatDWrQ.mjs")
	}
};
async function getServerFnById(id, access) {
	const serverFnInfo = manifest[id];
	if (!serverFnInfo) throw new Error("Server function info not found for " + id);
	const fnModule = serverFnInfo.module ??= await serverFnInfo.importer();
	if (!fnModule) throw new Error("Server function module not resolved for " + id);
	const action = fnModule[serverFnInfo.functionName];
	if (!action) throw new Error("Server function module export not resolved for serverFn ID: " + id);
	return action;
}
//#endregion
export { getServerFnById };
