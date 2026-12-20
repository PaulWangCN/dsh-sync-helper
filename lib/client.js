window.__ModuleLoader__.load({
	id: "dsh-sync-helper",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  SyncMark: () => SyncMark,
  SyncPanel: () => SyncPanel,
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(index_exports);
var import_react = require("react");

// src/client/i18n.ts
var NS = "dsh-sync-helper";
var zh = {
  "entry.label": "\u540C\u6B65\u52A9\u624B",
  "hero.title": "\u540C\u6B65\u52A9\u624B",
  "hero.subtitle": "\u8BA9\u6BCF\u53F0\u7535\u8111\u4E0A\u7684 DSH \u90FD\u62E5\u6709\u540C\u4E00\u5957\u63D2\u4EF6\u3001\u6280\u80FD\u3001MCP \u4E0E\u8BBE\u7F6E\u3002\u4F1A\u8BDD\u4E0E\u9690\u79C1\u6570\u636E\u9ED8\u8BA4\u4E0D\u540C\u6B65\u3002",
  "hero.badge": "\u73AF\u5883\u8FC1\u79FB \xB7 \u591A\u673A\u4E00\u81F4",
  "status.notConfigured": "\u5C1A\u672A\u8BBE\u7F6E\u540C\u6B65\u76EE\u7684\u5730",
  "status.ready": "\u5DF2\u5C31\u7EEA",
  "status.syncing": "\u540C\u6B65\u4E2D\u2026",
  "status.conflicts": "\u6709\u51B2\u7A81\u5F85\u5904\u7406",
  "status.error": "\u4E0A\u6B21\u540C\u6B65\u5931\u8D25",
  "status.lastSync": "\u4E0A\u6B21\u540C\u6B65",
  "status.never": "\u5C1A\u672A\u540C\u6B65",
  "btn.syncNow": "\u7ACB\u5373\u540C\u6B65",
  "btn.refresh": "\u5237\u65B0",
  "btn.save": "\u4FDD\u5B58\u914D\u7F6E",
  "btn.saved": "\u5DF2\u4FDD\u5B58",
  "btn.test": "\u6D4B\u8BD5\u8FDE\u63A5",
  "btn.testing": "\u6D4B\u8BD5\u4E2D\u2026",
  "btn.add": "\u6DFB\u52A0",
  "btn.remove": "\u79FB\u9664",
  "btn.cancel": "\u53D6\u6D88",
  "btn.close": "\u5173\u95ED",
  "btn.confirmSync": "\u786E\u8BA4\u540C\u6B65",
  "btn.unlock": "\u89E3\u9501",
  "btn.lock": "\u9501\u5B9A",
  "section.destination.title": "\u540C\u6B65\u76EE\u7684\u5730",
  "section.destination.desc": "\u540C\u6B65\u7A7A\u95F4\u53EA\u4FDD\u5B58\u73AF\u5883\u914D\u7F6E\u4E0E\u6587\u4EF6\uFF0C\u4E0D\u5305\u542B\u767B\u5F55\u4F1A\u8BDD\u3002\u6BCF\u53F0\u7535\u8111\u5404\u81EA\u9009\u62E9\u81EA\u5DF1\u7684\u5B58\u653E\u4F4D\u7F6E\u3002",
  "dest.type.folder": "\u672C\u5730\u6587\u4EF6\u5939 \xB7 U \u76D8 \xB7 \u7F51\u76D8\u540C\u6B65\u76EE\u5F55",
  "dest.type.git": "Git \u4ED3\u5E93 \xB7 GitHub \u79C1\u6709\u5E93 \xB7 \u81EA\u5EFA Git",
  "dest.folder.label": "\u6587\u4EF6\u5939\u8DEF\u5F84",
  "dest.folder.placeholder": "\u4F8B\u5982 D:\\DSHSync\\env \u6216 /Volumes/USB/dsh-sync",
  "dest.folder.hint": "U \u76D8\u3001NAS\u3001OneDrive / \u575A\u679C\u4E91 / Dropbox \u7684\u672C\u5730\u540C\u6B65\u76EE\u5F55\u90FD\u53EF\u4EE5\u3002\u540C\u6B65\u672C\u8EAB\u65E0\u9700\u8054\u7F51\uFF1B\u672C\u5730\u5F00\u53D1\u63D2\u4EF6\u4F1A\u968F\u5305\u6253\u5305\u4EA7\u7269\uFF0C\u53EF\u5728\u65B0\u673A\u79BB\u7EBF\u6062\u590D\uFF1Bnpm / Git \u6765\u6E90\u7684\u63D2\u4EF6\u6062\u590D\u65F6\u9700\u8054\u7F51\u6309\u7CBE\u786E\u7248\u672C\u91CD\u88C5\u3002",
  "dest.git.url": "\u4ED3\u5E93\u5730\u5740",
  "dest.git.urlPlaceholder": "https://github.com/you/dsh-env.git \u6216 git@github.com:you/dsh-env.git",
  "dest.git.branch": "\u5206\u652F\uFF08\u53EF\u9009\uFF0C\u9ED8\u8BA4 main\uFF09",
  "dest.git.hint": "\u8BF7\u4F7F\u7528\u79C1\u6709\u4ED3\u5E93\u4FDD\u5B58\u4E2A\u4EBA\u73AF\u5883\uFF1B\u8BA4\u8BC1\u4EA4\u7ED9\u672C\u673A Git \u51ED\u636E\u7BA1\u7406\u5668 / SSH key\uFF0C\u63D2\u4EF6\u81EA\u8EAB\u4E0D\u4FDD\u5B58\u4EFB\u4F55 Git \u4EE4\u724C\u3002",
  "dest.emptySpace": "\u8FD9\u662F\u4E00\u4E2A\u7A7A\u767D\u7684\u540C\u6B65\u7A7A\u95F4\uFF0C\u9996\u6B21\u540C\u6B65\u5C06\u5EFA\u7ACB\u521D\u59CB\u57FA\u7EBF\u3002",
  "dest.existingSpace": "\u68C0\u6D4B\u5230\u5DF2\u6709\u540C\u6B65\u7A7A\u95F4\uFF0C\u5171 {items} \u9879\uFF0C\u4FEE\u8BA2 r{rev}\uFF0C\u66F4\u65B0\u4E8E {time}\u3002",
  "dest.testFail": "\u8FDE\u63A5\u5931\u8D25",
  "section.content.title": "\u540C\u6B65\u5185\u5BB9",
  "section.content.desc": "\u52FE\u9009\u9700\u8981\u8DE8\u8BBE\u5907\u4FDD\u6301\u4E00\u81F4\u7684\u73AF\u5883\u7C7B\u522B\u3002\u957F\u4F1A\u8BDD\u3001\u7F13\u5B58\u3001\u767B\u5F55\u6001\u7B49\u6570\u636E\u6C38\u8FDC\u4E0D\u4F1A\u88AB\u81EA\u52A8\u5E26\u4E0A\u3002",
  "content.profiles": "\u540C\u6B65\u7684 Profile",
  "content.activeNote": "\u5F53\u524D\u6FC0\u6D3B\u7684 profile \u59CB\u7EC8\u5305\u542B\u5728\u5185\u3002",
  "content.noProfiles": "\u672A\u53D1\u73B0\u53EF\u540C\u6B65\u7684 profile\u3002",
  "content.workspaceRoots": "\u5DE5\u4F5C\u533A\u6280\u80FD\u6839\u76EE\u5F55\uFF08\u53EF\u9009\uFF09",
  "content.workspaceRoots.placeholder": "\u4F8B\u5982 D:\\workspace\\my-project",
  "content.workspaceRoots.hint": "\u53EA\u540C\u6B65\u8FD9\u4E9B\u5DE5\u4F5C\u533A\u4E0B .dsh/skills \u4E2D\u7684\u6280\u80FD\uFF1B\u8DEF\u5F84\u4F1A\u4EE5 $HOME / $DSH_HOME \u5F52\u4E00\u5316\uFF0C\u5E76\u6309\u5DE5\u4F5C\u533A\u8EAB\u4EFD\u5339\u914D\u3002",
  "content.offline": "\u79BB\u7EBF\u4E0E\u4EA7\u7269\u7B56\u7565",
  "content.folderEmbed": "\u6587\u4EF6\u5939\u6A21\u5F0F\uFF1A\u968F\u5305\u643A\u5E26\u63D2\u4EF6\u4EA7\u7269\uFF08\u53EF\u65AD\u7F51\u6062\u590D\uFF09",
  "content.gitEmbed": "Git \u6A21\u5F0F\uFF1A\u968F\u5305\u643A\u5E26\u63D2\u4EF6\u4EA7\u7269",
  "content.items": "\u672C\u673A\u6761\u76EE",
  "content.itemsHint": "\u53EF\u628A\u5355\u4E2A\u6761\u76EE\u6807\u8BB0\u4E3A\u300C\u4EC5\u672C\u673A\u300D\uFF1A\u4E0D\u4E0A\u4F20\u3001\u4E0D\u88AB\u8FDC\u7AEF\u8986\u76D6\u3002",
  "content.itemsEmpty": "\u672C\u673A\u6682\u65E0\u53EF\u540C\u6B65\u6761\u76EE\u3002",
  "content.filterAll": "\u5168\u90E8",
  "content.localOnly": "\u4EC5\u672C\u673A",
  "content.localOnlyShort": "\u672C\u673A",
  "content.unlockFirst": "\u51ED\u636E\u5E93\u5DF2\u5F00\u542F\u4F46\u5C1A\u672A\u89E3\u9501\uFF0C\u89E3\u9501\u540E\u624D\u4F1A\u626B\u63CF\u5E76\u540C\u6B65\u52A0\u5BC6\u51ED\u636E\u5305\u3002",
  "cat.plugins": "\u5DF2\u5B89\u88C5\u63D2\u4EF6",
  "cat.plugins.desc": "\u6309\u6765\u6E90 + \u7CBE\u786E\u7248\u672C\u8BB0\u5F55\uFF0C\u672C\u5730\u5F00\u53D1\u63D2\u4EF6\u6253\u5305\u4E3A\u79BB\u7EBF\u4EA7\u7269\u968F\u540C\u6B65\u3002",
  "cat.skills": "\u6280\u80FD\u6587\u4EF6",
  "cat.skills.desc": "\u7528\u6237\u7EA7 ~/.dsh/skills \u4E0E\u6240\u9009\u5DE5\u4F5C\u533A\u7684 .dsh/skills\u3002",
  "cat.skillState": "\u6280\u80FD\u542F\u505C\u72B6\u6001",
  "cat.skillState.desc": "\u6765\u81EA\u6280\u80FD\u4E2D\u67A2\u7684\u542F\u7528 / \u7981\u7528\u3001\u6807\u7B7E\u4E0E\u6765\u6E90\u5206\u7EC4\u3002",
  "cat.mcp": "MCP \u670D\u52A1\u5668",
  "cat.mcp.desc": "MCP \u8FDE\u63A5\u914D\u7F6E\uFF1B\u672C\u673A\u8DEF\u5F84\u81EA\u52A8\u5F52\u4E00\u5316\uFF0C\u5E73\u53F0\u4E13\u6709\u547D\u4EE4\u9700\u5728\u65B0\u7535\u8111\u786E\u8BA4\u3002",
  "cat.agents": "Agent \u9884\u8BBE",
  "cat.agents.desc": "\u81EA\u5B9A\u4E49 Agent \u9884\u8BBE\u914D\u7F6E\u3002",
  "cat.settings": "\u6A21\u578B\u4E0E\u901A\u7528\u8BBE\u7F6E",
  "cat.settings.desc": "\u9ED8\u8BA4\u6A21\u578B\u3001\u4F9B\u5E94\u5546\u5F15\u7528\u3001\u4E3B\u9898\u7B49\u57FA\u7840\u8BBE\u7F6E\uFF08\u4E0D\u542B\u5BC6\u94A5\uFF09\u3002",
  "cat.memory": "\u5168\u5C40 Memory",
  "cat.memory.desc": "~/.dsh/memory \u4E2D\u7684\u957F\u671F\u8BB0\u5FC6\uFF08\u9ED8\u8BA4\u5173\u95ED\uFF09\u3002",
  "cat.pluginData": "\u63D2\u4EF6\u79C1\u6709\u6570\u636E",
  "cat.pluginData.desc": "~/.dsh/data \u4E0B\u5404\u63D2\u4EF6\u7684\u6570\u636E\u76EE\u5F55\uFF08\u9ED8\u8BA4\u5173\u95ED\uFF09\u3002",
  "cat.credentials": "\u52A0\u5BC6\u51ED\u636E\u5305\uFF08\u5B9E\u9A8C\u6027\uFF09",
  "cat.credentials.desc": "API Key \u7B49\u670D\u52A1\u51ED\u636E\u7528\u53E3\u4EE4\u52A0\u5BC6\u540E\u540C\u6B65\uFF1B\u767B\u5F55\u6001 / \u8BBE\u5907\u4EE4\u724C\u6C38\u4E0D\u540C\u6B65\u3002",
  "section.auto.title": "\u81EA\u52A8\u540C\u6B65",
  "section.auto.desc": "\u53EA\u5728 DSH \u8FD0\u884C\u65F6\u540E\u53F0\u5B9A\u65F6\u6267\u884C\uFF1BDSH \u6CA1\u5F00\u65F6\u4F1A\u5728\u4E0B\u6B21\u542F\u52A8\u540E\u8865\u8DD1\u3002\u9996\u6B21\u540C\u6B65\u59CB\u7EC8\u9700\u8981\u624B\u52A8\u786E\u8BA4\u3002",
  "auto.enabled": "\u5F00\u542F\u81EA\u52A8\u540C\u6B65",
  "auto.every": "\u95F4\u9694\u540C\u6B65\uFF08\u5206\u949F\uFF09",
  "auto.everyHint": "\u7559\u7A7A\u6216 0 \u8868\u793A\u4E0D\u4F7F\u7528\u95F4\u9694\u540C\u6B65\u3002",
  "auto.daily": "\u6BCF\u5929\u5B9A\u65F6\u65F6\u523B",
  "auto.dailyHint": "24 \u5C0F\u65F6\u5236 HH:MM\uFF0C\u53EF\u6DFB\u52A0\u591A\u4E2A\u65F6\u523B\u3002",
  "auto.addTime": "\u6DFB\u52A0\u65F6\u523B",
  "auto.startup": "DSH \u542F\u52A8\u540E\u8865\u8DD1\u4E00\u6B21",
  "auto.exit": "DSH \u9000\u51FA\u524D\u5C3D\u529B\u540C\u6B65\u4E00\u6B21",
  "auto.lowRisk": "\u81EA\u52A8\u5E94\u7528\u4F4E\u98CE\u9669\u6539\u52A8",
  "auto.lowRiskHint": "\u6280\u80FD\u6587\u4EF6\u3001\u6280\u80FD\u72B6\u6001\u3001MCP \u4E0E\u8BBE\u7F6E\u53EF\u81EA\u52A8\u5199\u5165\uFF1B\u5B89\u88C5 / \u5347\u7EA7 / \u5378\u8F7D\u63D2\u4EF6\u548C\u51B2\u7A81\u59CB\u7EC8\u7B49\u5F85\u624B\u52A8\u786E\u8BA4\u3002\u5173\u95ED\u540E\u81EA\u52A8\u540C\u6B65\u4E0D\u6267\u884C\u4EFB\u4F55\u5199\u5165\u3002",
  "auto.nextRun": "\u4E0B\u6B21\u81EA\u52A8\u540C\u6B65\uFF1A{time}",
  "auto.never": "\u672A\u5B89\u6392",
  "vault.title": "\u51ED\u636E\u4FDD\u9669\u5E93",
  "vault.desc": "\u5F00\u542F\u300C\u52A0\u5BC6\u51ED\u636E\u5305\u300D\u540E\uFF0C\u53EF\u7528\u81EA\u5DF1\u7684\u53E3\u4EE4\u52A0\u5BC6 API Key \u7B49\u670D\u52A1\u51ED\u636E\u3002\u53E3\u4EE4\u53EA\u5728\u672C\u6B21 DSH \u8FD0\u884C\u671F\u95F4\u4FDD\u5B58\u5728\u5185\u5B58\u4E2D\uFF0C\u7EDD\u4E0D\u4F1A\u5199\u5165\u78C1\u76D8\u6216\u540C\u6B65\u7A7A\u95F4\u3002",
  "vault.passphrase": "\u51ED\u636E\u53E3\u4EE4",
  "vault.passphrasePlaceholder": "\u8F93\u5165\u7528\u4E8E\u52A0\u5BC6 / \u89E3\u5BC6\u7684\u4F1A\u8BDD\u53E3\u4EE4",
  "vault.statusUnlocked": "\u5DF2\u89E3\u9501\uFF08\u4EC5\u672C\u6B21\u4F1A\u8BDD\uFF09",
  "vault.statusLocked": "\u672A\u89E3\u9501",
  "vault.wrong": "\u53E3\u4EE4\u4E0D\u6B63\u786E",
  "vault.sessionHint": "\u65B0\u7535\u8111\u9996\u6B21\u63A5\u5165\u65F6\u8F93\u5165\u540C\u4E00\u53E3\u4EE4\u5373\u53EF\u89E3\u5F00\u540C\u6B65\u4E0B\u6765\u7684\u51ED\u636E\u5305\u3002\u767B\u5F55\u4EE4\u724C\u3001\u8BBE\u5907\u6807\u8BC6\u4E0E\u6D4F\u89C8\u5668\u4F1A\u8BDD\u4E0D\u5728\u6536\u96C6\u8303\u56F4\u5185\u3002",
  "vault.disabledHint": "\u5C1A\u672A\u5F00\u542F\u52A0\u5BC6\u51ED\u636E\u5305\uFF1A\u8BF7\u5148\u5728\u300C\u540C\u6B65\u5185\u5BB9\u300D\u4E2D\u52FE\u9009\u201C\u52A0\u5BC6\u51ED\u636E\u5305\u201D\u3002",
  "plan.title": "\u540C\u6B65\u9884\u89C8",
  "plan.loading": "\u6B63\u5728\u6BD4\u5BF9\u672C\u5730\u4E0E\u540C\u6B65\u7A7A\u95F4\u2026",
  "plan.firstConnectEmpty": "\u8FD9\u53F0\u7535\u8111\u5C06\u5EFA\u7ACB\u65B0\u7684\u540C\u6B65\u7A7A\u95F4\uFF0C\u5E76\u4E0A\u4F20\u4EE5\u4E0B n \u9879\uFF1A",
  "plan.firstConnectExisting": "\u8FD9\u662F\u672C\u673A\u9996\u6B21\u63A5\u5165\u5DF2\u6709\u540C\u6B65\u7A7A\u95F4\u3002\u9ED8\u8BA4\u5BF9\u9F50\u540C\u6B65\u7A7A\u95F4\uFF1B\u672C\u673A\u72EC\u6709\u7684\u6761\u76EE\u9700\u8981\u4F60\u52FE\u9009\u540E\u624D\u4F1A\u52A0\u5165\u3002",
  "plan.summary.push": "\u5C06\u4E0A\u4F20",
  "plan.summary.pull": "\u5C06\u62C9\u53D6",
  "plan.summary.conflicts": "\u51B2\u7A81",
  "plan.summary.candidates": "\u672C\u673A\u72EC\u6709",
  "plan.summary.localMissing": "\u672C\u5730\u7F3A\u5931",
  "plan.summary.remoteRemoved": "\u7A7A\u95F4\u5DF2\u79FB\u9664",
  "plan.summary.inSync": "\u5DF2\u4E00\u81F4",
  "plan.conflicts": "\u9700\u8981\u4F60\u51B3\u5B9A\u7684\u51B2\u7A81\uFF08\u672A\u5904\u7406\u524D\u4E0D\u4F1A\u8986\u76D6\u4EFB\u4F55\u4E00\u8FB9\uFF09",
  "plan.candidates": "\u672C\u673A\u72EC\u6709\u7684\u6761\u76EE\uFF08\u9ED8\u8BA4\u4E0D\u52A0\u5165\u540C\u6B65\u7A7A\u95F4\uFF09",
  "plan.candidateAdd": "\u52A0\u5165\u540C\u6B65\u7A7A\u95F4",
  "plan.missing": "\u672C\u5730\u7F3A\u5931\u7684\u6761\u76EE\uFF08\u9ED8\u8BA4\u4E0D\u81EA\u52A8\u6062\u590D\uFF0C\u4E5F\u4E0D\u4ECE\u7A7A\u95F4\u79FB\u9664\uFF09",
  "plan.removed": "\u540C\u6B65\u7A7A\u95F4\u91CC\u5DF2\u4E0D\u5B58\u5728\u7684\u6761\u76EE\uFF08\u4E0D\u4F1A\u81EA\u52A8\u5220\u9664\u672C\u5730\u6587\u4EF6\uFF09",
  "plan.pendingUnlock": "\u5F85\u89E3\u9501\u7684\u51ED\u636E\u5305\uFF08\u8F93\u5165\u53E3\u4EE4\u540E\u540C\u6B65\uFF09",
  "plan.pushList": "\u5C06\u4E0A\u4F20\u5230\u540C\u6B65\u7A7A\u95F4",
  "plan.pullList": "\u5C06\u4ECE\u540C\u6B65\u7A7A\u95F4\u62C9\u53D6",
  "plan.conflictLocal": "\u672C\u673A\u7248\u672C",
  "plan.conflictRemote": "\u8FDC\u7AEF\u7248\u672C",
  "kind.both-modified": "\u4E24\u8FB9\u90FD\u505A\u4E86\u4E0D\u540C\u4FEE\u6539",
  "kind.first-connect-different": "\u9996\u6B21\u63A5\u5165\u65F6\u672C\u673A\u4E0E\u8FDC\u7AEF\u4E0D\u540C",
  "kind.local-missing-remote-modified": "\u672C\u673A\u5DF2\u5220\u9664\uFF0C\u4F46\u8FDC\u7AEF\u53C8\u88AB\u4FEE\u6539",
  "kind.local-modified-remote-removed": "\u8FDC\u7AEF\u5DF2\u79FB\u9664\uFF0C\u4F46\u672C\u673A\u53C8\u505A\u4E86\u4FEE\u6539",
  "kind.local-only-different": "\u4EC5\u672C\u673A\u5B58\u5728\u4E14\u4E0E\u57FA\u7EBF\u4E0D\u540C",
  "kind.pending-unlock": "\u51ED\u636E\u5305\u5F85\u89E3\u9501",
  "choice.local": "\u4FDD\u7559\u672C\u5730\u5E76\u4E0A\u4F20",
  "choice.remote": "\u91C7\u7528\u8FDC\u7AEF",
  "choice.both": "\u4E24\u8FB9\u4FDD\u7559",
  "choice.restore": "\u6062\u590D\u8FDC\u7AEF\u7248\u672C",
  "choice.remove-local": "\u5220\u9664\u672C\u5730",
  "choice.remove-remote": "\u4ECE\u540C\u6B65\u7A7A\u95F4\u79FB\u9664",
  "choice.keep-local-only": "\u4EC5\u4FDD\u7559\u5728\u672C\u673A",
  "plan.noChanges": "\u672C\u673A\u4E0E\u540C\u6B65\u7A7A\u95F4\u5DF2\u5B8C\u5168\u4E00\u81F4\uFF0C\u65E0\u9700\u540C\u6B65\u3002",
  "plan.confirm": "\u786E\u8BA4\u540C\u6B65 ({n} \u9879\u53D8\u66F4)",
  "plan.syncing": "\u6B63\u5728\u540C\u6B65\u2026",
  "plan.syncDone": "\u540C\u6B65\u5B8C\u6210",
  "plan.syncPartial": "\u540C\u6B65\u5B8C\u6210\uFF0C\u4F46\u6709\u90E8\u5206\u6761\u76EE\u9700\u8981\u6CE8\u610F",
  "plan.syncFailed": "\u540C\u6B65\u672A\u5B8C\u6210",
  "plan.manualTitle": "\u9700\u8981\u624B\u52A8\u5904\u7406\u6216\u786E\u8BA4\u7684\u6B65\u9AA4",
  "plan.needsRestart": "\u90E8\u5206\u63D2\u4EF6 / \u914D\u7F6E\u6539\u52A8\u53EF\u80FD\u9700\u8981\u5728 DSH \u4E2D\u91CD\u65B0\u52A0\u8F7D\u63D2\u4EF6\u6216\u91CD\u542F\u540E\u5B8C\u5168\u751F\u6548\u3002",
  "plan.resultCounts": "\u4E0A\u4F20 {pushed} \u9879 \xB7 \u62C9\u53D6 {pulled} \u9879",
  "plan.reason.vault-locked": "\u51ED\u636E\u5E93\u672A\u89E3\u9501",
  "plan.reason.workspace-missing": "\u7F3A\u5C11\u5BF9\u5E94\u7684\u5DE5\u4F5C\u533A\u6839\u76EE\u5F55",
  "plan.reason.profile-missing": "\u76EE\u6807 profile \u4E0D\u5B58\u5728",
  "plan.reason.cli-missing": "\u672A\u627E\u5230 dsh \u547D\u4EE4\u884C\u5DE5\u5177",
  "plan.reason.plugin-install-failed": "\u63D2\u4EF6\u5B89\u88C5\u547D\u4EE4\u5931\u8D25",
  "plan.reason.plugin-remove-failed": "\u63D2\u4EF6\u5378\u8F7D\u547D\u4EE4\u5931\u8D25",
  "plan.reason.auto-needs-confirmation": "\u81EA\u52A8\u540C\u6B65\u4E0D\u5B89\u88C5\u63D2\u4EF6\uFF0C\u8BF7\u624B\u52A8\u540C\u6B65\u786E\u8BA4",
  "plan.reason.keep-both-failed": "\u65E0\u6CD5\u4FDD\u5B58\u672C\u673A\u526F\u672C",
  "plan.reason.keep-both-partial": "\u672C\u673A\u526F\u672C\u5DF2\u4FDD\u5B58\uFF0C\u4F46\u8FDC\u7AEF\u7248\u672C\u672A\u80FD\u5E94\u7528",
  "plan.reason.missing-tarball": "\u540C\u6B65\u7A7A\u95F4\u7F3A\u5C11\u5185\u5D4C\u63D2\u4EF6\u5305",
  "plan.reason.invalid-plugin-tarball": "\u5185\u5D4C\u63D2\u4EF6\u5305\u65E0\u6548",
  "plan.reason.invalid-plugin-descriptor": "\u63D2\u4EF6\u63CF\u8FF0\u65E0\u6548",
  "history.title": "\u540C\u6B65\u5386\u53F2",
  "history.empty": "\u8FD8\u6CA1\u6709\u540C\u6B65\u8BB0\u5F55\u3002",
  "history.pushed": "\u4E0A\u4F20 {n}",
  "history.pulled": "\u62C9\u53D6 {n}",
  "history.conflicts": "{n} \u4E2A\u51B2\u7A81",
  "history.summary.synced": "\u540C\u6B65\u6210\u529F",
  "history.summary.up-to-date": "\u5DF2\u662F\u6700\u65B0",
  "history.summary.conflicts": "\u6709\u5F85\u5904\u7406\u51B2\u7A81",
  "history.summary.manual": "\u90E8\u5206\u9700\u8981\u624B\u52A8\u5904\u7406",
  "history.summary.partial": "\u90E8\u5206\u5931\u8D25",
  "history.summary.failed": "\u5931\u8D25",
  "trigger.manual": "\u624B\u52A8",
  "trigger.auto": "\u81EA\u52A8",
  "trigger.startup": "\u542F\u52A8\u8865\u8DD1",
  "trigger.exit": "\u9000\u51FA\u524D",
  "trigger.resume": "\u6062\u590D\u540E",
  "footer.text": "\u540C\u6B65\u7A7A\u95F4\u662F\u666E\u901A\u6587\u4EF6 + JSON\uFF0C\u53EF\u968F\u65F6\u7528 Git \u6216\u6587\u4EF6\u7BA1\u7406\u5668\u5BA1\u8BA1\uFF1B\u5220\u9664\u3001\u8986\u76D6\u7C7B\u6539\u52A8\u6C38\u8FDC\u9700\u8981\u4F60\u7684\u660E\u786E\u9009\u62E9\u3002",
  "common.on": "\u5F00",
  "common.off": "\u5173",
  "common.error": "\u51FA\u9519\u4E86",
  "common.none": "\u65E0"
};
var en = {
  "entry.label": "Sync Helper",
  "hero.title": "Sync Helper",
  "hero.subtitle": "Give every computer the same DSH plugins, skills, MCP servers and settings. Sessions and private data stay out by default.",
  "hero.badge": "Environment portability \xB7 Multi-machine consistency",
  "status.notConfigured": "No sync destination yet",
  "status.ready": "Ready",
  "status.syncing": "Syncing\u2026",
  "status.conflicts": "Conflicts need a decision",
  "status.error": "Last sync failed",
  "status.lastSync": "Last sync",
  "status.never": "Never synced",
  "btn.syncNow": "Sync now",
  "btn.refresh": "Refresh",
  "btn.save": "Save settings",
  "btn.saved": "Saved",
  "btn.test": "Test connection",
  "btn.testing": "Testing\u2026",
  "btn.add": "Add",
  "btn.remove": "Remove",
  "btn.cancel": "Cancel",
  "btn.close": "Close",
  "btn.confirmSync": "Confirm sync",
  "btn.unlock": "Unlock",
  "btn.lock": "Lock",
  "section.destination.title": "Sync destination",
  "section.destination.desc": "A sync space only stores environment configuration and files \u2014 never login sessions. Each computer picks its own location.",
  "dest.type.folder": "Local folder \xB7 USB drive \xB7 cloud-synced folder",
  "dest.type.git": "Git repository \xB7 private GitHub repo \xB7 self-hosted Git",
  "dest.folder.label": "Folder path",
  "dest.folder.placeholder": "e.g. D:\\DSHSync\\env or /Volumes/USB/dsh-sync",
  "dest.folder.hint": "Works with a USB stick, NAS, or the local folder of OneDrive / Dropbox / iCloud / \u575A\u679C\u4E91. Syncing itself needs no network. Local development plugins are bundled as artefacts and can be restored offline; npm / Git plugins are reinstalled by exact version and need a network connection.",
  "dest.git.url": "Repository URL",
  "dest.git.urlPlaceholder": "https://github.com/you/dsh-env.git or git@github.com:you/dsh-env.git",
  "dest.git.branch": "Branch (optional, default main)",
  "dest.git.hint": "Keep personal environments in a PRIVATE repository. Authentication is delegated to your Git credential manager / SSH key; the plugin never stores Git tokens.",
  "dest.emptySpace": "This is an empty sync space. The first sync will create the initial baseline.",
  "dest.existingSpace": "Existing sync space found: {items} items, revision r{rev}, updated {time}.",
  "dest.testFail": "Connection failed",
  "section.content.title": "What to sync",
  "section.content.desc": "Choose which kinds of environment state should stay consistent across devices. Sessions, caches and login state are never included automatically.",
  "content.profiles": "Profiles to sync",
  "content.activeNote": "The active profile is always included.",
  "content.noProfiles": "No syncable profile found.",
  "content.workspaceRoots": "Workspace skill roots (optional)",
  "content.workspaceRoots.placeholder": "e.g. D:\\workspace\\my-project",
  "content.workspaceRoots.hint": "Only skills in <workspace>/.dsh/skills are synced; paths are normalised with $HOME / $DSH_HOME and matched by workspace identity.",
  "content.offline": "Offline & artefacts",
  "content.folderEmbed": "Folder mode: bundle plugin artefacts (offline restore)",
  "content.gitEmbed": "Git mode: bundle plugin artefacts",
  "content.items": "Items on this computer",
  "content.itemsHint": "Mark single items as \u201CThis computer only\u201D: never uploaded, never overwritten remotely.",
  "content.itemsEmpty": "No syncable items on this computer yet.",
  "content.filterAll": "All",
  "content.localOnly": "This computer only",
  "content.localOnlyShort": "local",
  "content.unlockFirst": "The credentials vault is enabled but locked. Unlock it to scan and sync the encrypted bundle.",
  "cat.plugins": "Installed plugins",
  "cat.plugins.desc": "Recorded by source + exact version; local development plugins are packaged as offline artefacts.",
  "cat.skills": "Skill files",
  "cat.skills.desc": "User-level ~/.dsh/skills and .dsh/skills of selected workspaces.",
  "cat.skillState": "Skill enablement",
  "cat.skillState.desc": "Enabled / disabled state, tags and source groups from Skill Hub.",
  "cat.mcp": "MCP servers",
  "cat.mcp.desc": "MCP connection configs with machine paths normalised; platform-specific commands need review on a new computer.",
  "cat.agents": "Agent presets",
  "cat.agents.desc": "Custom agent preset configurations.",
  "cat.settings": "Models & general settings",
  "cat.settings.desc": "Default model, provider references, theme and other basic settings (no secrets).",
  "cat.memory": "Global memory",
  "cat.memory.desc": "Long-term memory in ~/.dsh/memory (off by default).",
  "cat.pluginData": "Plugin private data",
  "cat.pluginData.desc": "Per-plugin data folders under ~/.dsh/data (off by default).",
  "cat.credentials": "Encrypted credentials (experimental)",
  "cat.credentials.desc": "API keys and similar secrets, encrypted with your passphrase; login and device tokens are never collected.",
  "section.auto.title": "Automatic sync",
  "section.auto.desc": "Runs in the background only while DSH is open; missed slots are caught up after the next start. The very first sync is always manual.",
  "auto.enabled": "Enable automatic sync",
  "auto.every": "Interval sync (minutes)",
  "auto.everyHint": "Leave empty or 0 to skip interval sync.",
  "auto.daily": "Daily times",
  "auto.dailyHint": "24-hour HH:MM, multiple times allowed.",
  "auto.addTime": "Add time",
  "auto.startup": "Catch up once after DSH starts",
  "auto.exit": "Best-effort sync before DSH exits",
  "auto.lowRisk": "Auto-apply low-risk changes",
  "auto.lowRiskHint": "Skill files, skill state, MCP and settings may be written automatically; plugin install / upgrade / uninstall and conflicts always wait for manual confirmation. When off, automatic sync writes nothing.",
  "auto.nextRun": "Next automatic sync: {time}",
  "auto.never": "Not scheduled",
  "vault.title": "Credentials vault",
  "vault.desc": "With \u201CEncrypted credentials\u201D enabled, API keys and similar secrets are encrypted with a passphrase of your choice. The passphrase lives only in memory for this DSH session and is never written to disk or the sync space.",
  "vault.passphrase": "Vault passphrase",
  "vault.passphrasePlaceholder": "Session passphrase to encrypt / decrypt",
  "vault.statusUnlocked": "Unlocked (this session only)",
  "vault.statusLocked": "Locked",
  "vault.wrong": "Wrong passphrase",
  "vault.sessionHint": "Enter the same passphrase on a new computer to open the synced credentials bundle. Login tokens, device IDs and browser sessions are out of scope.",
  "vault.disabledHint": "Encrypted credentials are off: tick \u201CEncrypted credentials\u201D under What to sync first.",
  "plan.title": "Sync preview",
  "plan.loading": "Comparing this computer with the sync space\u2026",
  "plan.firstConnectEmpty": "This computer will create a new sync space and upload these n items:",
  "plan.firstConnectExisting": "First time this computer joins an existing sync space. It aligns to the space by default; local-only items join only if you tick them.",
  "plan.summary.push": "to upload",
  "plan.summary.pull": "to pull",
  "plan.summary.conflicts": "conflicts",
  "plan.summary.candidates": "local-only",
  "plan.summary.localMissing": "missing locally",
  "plan.summary.remoteRemoved": "removed remotely",
  "plan.summary.inSync": "in sync",
  "plan.conflicts": "Conflicts that need your decision (nothing is overwritten while unresolved)",
  "plan.candidates": "Items only on this computer (not added by default)",
  "plan.candidateAdd": "Add to sync space",
  "plan.missing": "Items missing locally (never auto-restored or removed remotely)",
  "plan.removed": "Items no longer in the sync space (local files are never deleted automatically)",
  "plan.pendingUnlock": "Locked credentials bundle (enter the passphrase, then sync)",
  "plan.pushList": "Will be uploaded to the sync space",
  "plan.pullList": "Will be pulled from the sync space",
  "plan.conflictLocal": "Local version",
  "plan.conflictRemote": "Remote version",
  "kind.both-modified": "Both sides changed differently",
  "kind.first-connect-different": "Local and remote differ on first connect",
  "kind.local-missing-remote-modified": "Deleted locally, then modified remotely",
  "kind.local-modified-remote-removed": "Removed remotely, then modified locally",
  "kind.local-only-different": "Only local, and different from baseline",
  "kind.pending-unlock": "Credentials bundle locked",
  "choice.local": "Keep local & upload",
  "choice.remote": "Use remote",
  "choice.both": "Keep both",
  "choice.restore": "Restore remote version",
  "choice.remove-local": "Delete local copy",
  "choice.remove-remote": "Remove from sync space",
  "choice.keep-local-only": "Keep on this computer only",
  "plan.noChanges": "This computer and the sync space are identical. Nothing to sync.",
  "plan.confirm": "Confirm sync ({n} changes)",
  "plan.syncing": "Syncing\u2026",
  "plan.syncDone": "Sync complete",
  "plan.syncPartial": "Sync finished, but some items need attention",
  "plan.syncFailed": "Sync did not finish",
  "plan.manualTitle": "Steps that need manual action or confirmation",
  "plan.needsRestart": "Some plugin / config changes may need a plugin reload or a DSH restart to fully take effect.",
  "plan.resultCounts": "{pushed} uploaded \xB7 {pulled} pulled",
  "plan.reason.vault-locked": "Vault is locked",
  "plan.reason.workspace-missing": "Workspace root is missing",
  "plan.reason.profile-missing": "Target profile does not exist",
  "plan.reason.cli-missing": "dsh CLI not found",
  "plan.reason.plugin-install-failed": "Plugin install command failed",
  "plan.reason.plugin-remove-failed": "Plugin remove command failed",
  "plan.reason.auto-needs-confirmation": "Auto sync does not install plugins; run a manual sync",
  "plan.reason.keep-both-failed": "Could not save the local copy",
  "plan.reason.keep-both-partial": "Local copy saved, but the remote version was not applied",
  "plan.reason.missing-tarball": "Embedded plugin archive is missing from the space",
  "plan.reason.invalid-plugin-tarball": "Embedded plugin archive is invalid",
  "plan.reason.invalid-plugin-descriptor": "Plugin descriptor is invalid",
  "history.title": "Sync history",
  "history.empty": "No sync records yet.",
  "history.pushed": "uploaded {n}",
  "history.pulled": "pulled {n}",
  "history.conflicts": "{n} conflicts",
  "history.summary.synced": "Synced",
  "history.summary.up-to-date": "Already up to date",
  "history.summary.conflicts": "Conflicts pending",
  "history.summary.manual": "Some steps need manual action",
  "history.summary.partial": "Partially failed",
  "history.summary.failed": "Failed",
  "trigger.manual": "Manual",
  "trigger.auto": "Auto",
  "trigger.startup": "Startup catch-up",
  "trigger.exit": "Before exit",
  "trigger.resume": "After resume",
  "footer.text": "A sync space is plain files + JSON you can audit with Git or a file manager. Destructive changes always require your explicit choice.",
  "common.on": "On",
  "common.off": "Off",
  "common.error": "Error",
  "common.none": "None"
};
var dictionaries = { zh, en };

// src/client/styles.ts
var STYLES = `
.sh-root {
  --sh-brand: var(--dsw-alias-brand-primary, #4d6bfe);
  --sh-brand-2: #7c5cff;
  --sh-ok: #2da44e;
  --sh-warn: #d29922;
  --sh-danger: #e5484d;
  --sh-text: var(--dsw-alias-label-primary, #1f2328);
  --sh-text-2: var(--dsw-alias-label-secondary, #59636e);
  --sh-text-3: var(--dsw-alias-label-tertiary, #818b98);
  --sh-bg: var(--dsw-alias-bg-base, #ffffff);
  --sh-card: var(--dsw-alias-settings-card-fill, var(--dsw-alias-bg-layer-2, #ffffff));
  --sh-line: var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.18));
  --sh-line-strong: var(--dsw-alias-border-l3, rgba(128, 128, 128, 0.28));
  --sh-hover: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.08));
  color: var(--sh-text);
  font-family: var(--dsw-font-family, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif);
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 1060px;
  padding-bottom: 40px;
  font-size: 13px;
  line-height: 1.55;
}
.sh-root *, .sh-root *::before, .sh-root *::after { box-sizing: border-box; }
.sh-root button, .sh-root input, .sh-root select { font-family: inherit; }

/* ---------- hero ---------- */
.sh-hero {
  position: relative;
  overflow: hidden;
  border-radius: var(--dsw-radius-xl, 20px);
  padding: 22px 24px 20px;
  color: #fff;
  background:
    radial-gradient(120% 160% at 100% 0%, rgba(124, 92, 255, 0.55) 0%, rgba(124, 92, 255, 0) 55%),
    radial-gradient(90% 140% at 0% 100%, rgba(0, 194, 168, 0.38) 0%, rgba(0, 194, 168, 0) 55%),
    linear-gradient(135deg, #2c46d9 0%, #3f5efb 45%, #4f7cff 100%);
  box-shadow: 0 10px 30px -14px rgba(44, 70, 217, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.18);
}
.sh-hero::after {
  content: "";
  position: absolute;
  right: -40px;
  top: -50px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 0 0 26px rgba(255, 255, 255, 0.045), 0 0 0 54px rgba(255, 255, 255, 0.03);
  pointer-events: none;
}
.sh-hero-top { display: flex; align-items: center; gap: 14px; position: relative; z-index: 1; }
.sh-hero-logo {
  width: 44px; height: 44px; flex: none;
  display: grid; place-items: center;
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.28);
  backdrop-filter: blur(6px);
}
.sh-hero-title { font-size: 21px; font-weight: 700; letter-spacing: 0.2px; margin: 0; line-height: 1.25; }
.sh-hero-badge {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 11px; font-weight: 500; letter-spacing: 0.3px;
  padding: 3px 9px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.22);
  margin-top: 5px;
}
.sh-hero-sub { position: relative; z-index: 1; margin: 12px 0 0; font-size: 13px; line-height: 1.65; color: rgba(255, 255, 255, 0.88); max-width: 720px; }
.sh-hero-actions { position: relative; z-index: 1; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 16px; }
.sh-hero-status { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; padding: 5px 11px; border-radius: 999px; background: rgba(10, 20, 60, 0.28); border: 1px solid rgba(255, 255, 255, 0.2); color: #fff; }
.sh-hero-meta { font-size: 12px; color: rgba(255, 255, 255, 0.78); }
.sh-dot { width: 7px; height: 7px; border-radius: 50%; background: #7ce38b; box-shadow: 0 0 0 3px rgba(124, 227, 139, 0.22); }
.sh-dot[data-tone="warn"] { background: #ffd166; box-shadow: 0 0 0 3px rgba(255, 209, 102, 0.22); }
.sh-dot[data-tone="danger"] { background: #ff8f8f; box-shadow: 0 0 0 3px rgba(255, 143, 143, 0.22); }
.sh-dot[data-tone="idle"] { background: rgba(255, 255, 255, 0.55); box-shadow: none; }
.sh-dot[data-tone="running"] { animation: sh-pulse 1s ease-in-out infinite; }
@keyframes sh-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.82); } }
.sh-hero .sh-btn-primary { background: #fff; color: #2c46d9; box-shadow: 0 4px 14px -4px rgba(0, 0, 0, 0.35); }
.sh-hero .sh-btn-primary:hover { background: #f2f5ff; transform: translateY(-1px); }
.sh-hero .sh-btn-ghost { background: rgba(255, 255, 255, 0.14); color: #fff; border-color: rgba(255, 255, 255, 0.28); }
.sh-hero .sh-btn-ghost:hover { background: rgba(255, 255, 255, 0.24); }

/* ---------- cards ---------- */
.sh-card {
  background: var(--sh-card);
  border: 1px solid var(--sh-line);
  border-radius: var(--dsw-radius-lg, 16px);
  padding: 16px 18px 16px;
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.03);
  animation: sh-fade 0.28s ease both;
}
@keyframes sh-fade { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
.sh-card-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.sh-card-title { display: flex; align-items: center; gap: 8px; font-size: 14.5px; font-weight: 650; margin: 0; letter-spacing: 0.1px; }
.sh-card-title .sh-ico { color: var(--sh-brand); }
.sh-desc { margin: 5px 0 13px; font-size: 12.5px; line-height: 1.65; color: var(--sh-text-2); }
.sh-muted { color: var(--sh-text-3); font-size: 12px; }
.sh-mono { font-family: var(--ds-font-family-code, ui-monospace, "Cascadia Code", Consolas, monospace); font-size: 12px; }
.sh-ico { display: inline-flex; flex: none; }

/* ---------- form controls ---------- */
.sh-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.sh-row-top { align-items: flex-start; }
.sh-grow { flex: 1 1 200px; min-width: 0; }
.sh-gap-sm { gap: 6px; }
.sh-input, .sh-select {
  height: 34px;
  width: 100%;
  border-radius: 9px;
  border: 1px solid var(--sh-line-strong);
  background: var(--sh-bg);
  color: var(--sh-text);
  padding: 0 11px;
  font-size: 13px;
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
}
.sh-select { width: auto; max-width: 100%; cursor: pointer; padding-right: 26px; }
.sh-input::placeholder { color: var(--sh-text-3); }
.sh-input:focus, .sh-select:focus { border-color: var(--sh-brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--sh-brand) 16%, transparent); }
.sh-input.sh-mono { font-size: 12.5px; }
.sh-label { font-size: 12px; font-weight: 600; color: var(--sh-text-2); margin-bottom: 5px; display: block; }
.sh-field { flex: 1 1 260px; min-width: 0; }

.sh-btn {
  appearance: none;
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  height: 33px; padding: 0 13px;
  border-radius: 9px;
  border: 1px solid var(--sh-line-strong);
  background: var(--sh-bg);
  color: var(--sh-text);
  font-size: 12.5px; font-weight: 550;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s, border-color 0.15s, transform 0.12s, box-shadow 0.15s, opacity 0.15s;
}
.sh-btn:hover:not(:disabled) { background: var(--sh-hover); }
.sh-btn:active:not(:disabled) { transform: translateY(1px); }
.sh-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.sh-btn-primary {
  background: linear-gradient(135deg, #3d5bf5 0%, #5b7cff 100%);
  color: #fff;
  border-color: transparent;
  box-shadow: 0 4px 12px -4px color-mix(in srgb, var(--sh-brand) 55%, transparent);
}
.sh-btn-primary:hover:not(:disabled) { background: linear-gradient(135deg, #3550e6 0%, #5271f2 100%); box-shadow: 0 6px 16px -4px color-mix(in srgb, var(--sh-brand) 65%, transparent); }
.sh-btn-ghost { background: transparent; border-color: transparent; color: var(--sh-text-2); }
.sh-btn-ghost:hover:not(:disabled) { background: var(--sh-hover); color: var(--sh-text); }
.sh-btn-danger { color: var(--sh-danger); border-color: color-mix(in srgb, var(--sh-danger) 35%, transparent); background: color-mix(in srgb, var(--sh-danger) 7%, transparent); }
.sh-btn-sm { height: 27px; padding: 0 10px; font-size: 12px; border-radius: 8px; }
.sh-btn[data-selected="true"] { border-color: var(--sh-brand); background: color-mix(in srgb, var(--sh-brand) 12%, transparent); color: var(--sh-brand); font-weight: 600; }

/* ---------- toggle switch ---------- */
.sh-switch { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; user-select: none; font-size: 13px; }
.sh-switch input { position: absolute; opacity: 0; pointer-events: none; width: 0; height: 0; }
.sh-switch-track {
  width: 34px; height: 20px; border-radius: 999px; flex: none;
  background: color-mix(in srgb, var(--sh-text-3) 42%, transparent);
  position: relative; transition: background 0.18s;
}
.sh-switch-track::after {
  content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%;
  background: #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25); transition: transform 0.18s cubic-bezier(0.3, 1.4, 0.5, 1);
}
.sh-switch input:checked + .sh-switch-track { background: linear-gradient(135deg, #3d5bf5, #6d8bff); }
.sh-switch input:checked + .sh-switch-track::after { transform: translateX(14px); }
.sh-switch input:focus-visible + .sh-switch-track { box-shadow: 0 0 0 3px color-mix(in srgb, var(--sh-brand) 22%, transparent); }
.sh-switch input:disabled + .sh-switch-track { opacity: 0.5; }

/* ---------- chips / pills ---------- */
.sh-chip { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 550; padding: 1.5px 7px; border-radius: 6px; background: color-mix(in srgb, var(--sh-text-3) 14%, transparent); color: var(--sh-text-2); white-space: nowrap; }
.sh-chip[data-cat="plugins"] { background: color-mix(in srgb, #5b6cff 15%, transparent); color: #4957e8; }
.sh-chip[data-cat="skills"] { background: color-mix(in srgb, #0f9d8a 15%, transparent); color: #0b8a79; }
.sh-chip[data-cat="skillState"] { background: color-mix(in srgb, #1d9bd1 15%, transparent); color: #1585b6; }
.sh-chip[data-cat="mcp"] { background: color-mix(in srgb, #d98a00 16%, transparent); color: #b37200; }
.sh-chip[data-cat="agent"] { background: color-mix(in srgb, #8b5cf6 15%, transparent); color: #7647e6; }
.sh-chip[data-cat="setting"] { background: color-mix(in srgb, #3b82f6 15%, transparent); color: #2f6fd8; }
.sh-chip[data-cat="data"] { background: color-mix(in srgb, #64748b 16%, transparent); color: #526075; }
.sh-chip[data-cat="credentials"] { background: color-mix(in srgb, #e5484d 13%, transparent); color: #c73a3f; }
body[data-ds-dark-theme] .sh-chip[data-cat="plugins"] { color: #9aa6ff; }
body[data-ds-dark-theme] .sh-chip[data-cat="skills"] { color: #5fd3c2; }
body[data-ds-dark-theme] .sh-chip[data-cat="skillState"] { color: #6cc7ee; }
body[data-ds-dark-theme] .sh-chip[data-cat="mcp"] { color: #f0b754; }
body[data-ds-dark-theme] .sh-chip[data-cat="agent"] { color: #b79bfb; }
body[data-ds-dark-theme] .sh-chip[data-cat="setting"] { color: #80b3ff; }
body[data-ds-dark-theme] .sh-chip[data-cat="data"] { color: #9fb0c4; }
body[data-ds-dark-theme] .sh-chip[data-cat="credentials"] { color: #ff8f93; }
.sh-pill { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: color-mix(in srgb, var(--sh-ok) 14%, transparent); color: var(--sh-ok); }
.sh-pill[data-tone="warn"] { background: color-mix(in srgb, var(--sh-warn) 16%, transparent); color: #b07a05; }
.sh-pill[data-tone="danger"] { background: color-mix(in srgb, var(--sh-danger) 13%, transparent); color: var(--sh-danger); }
.sh-pill[data-tone="info"] { background: color-mix(in srgb, var(--sh-brand) 12%, transparent); color: var(--sh-brand); }
.sh-pill[data-tone="muted"] { background: color-mix(in srgb, var(--sh-text-3) 14%, transparent); color: var(--sh-text-2); }

/* ---------- category grid ---------- */
.sh-grid2 { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 9px; }
.sh-cat {
  display: flex; align-items: flex-start; gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--sh-line);
  border-radius: 12px;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s, box-shadow 0.15s;
  background: transparent;
}
.sh-cat:hover { background: var(--sh-hover); }
.sh-cat[data-on="true"] {
  border-color: color-mix(in srgb, var(--sh-brand) 42%, transparent);
  background: color-mix(in srgb, var(--sh-brand) 5%, transparent);
}
.sh-cat-title { font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.sh-cat-desc { font-size: 11.5px; line-height: 1.55; color: var(--sh-text-2); margin-top: 2px; }
.sh-cat input[type="checkbox"], .sh-checkbox { width: 15px; height: 15px; margin-top: 2px; accent-color: var(--sh-brand); flex: none; cursor: pointer; }

/* ---------- lists ---------- */
.sh-list { border: 1px solid var(--sh-line); border-radius: 12px; overflow: hidden; }
.sh-list-item { display: flex; align-items: center; gap: 10px; padding: 8px 11px; border-bottom: 1px solid var(--sh-line); background: transparent; min-width: 0; }
.sh-list-item:last-child { border-bottom: none; }
.sh-list-item:hover { background: var(--sh-hover); }
.sh-item-name { font-size: 12.5px; font-weight: 550; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sh-item-sub { font-size: 11.5px; color: var(--sh-text-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sh-scroll { max-height: 300px; overflow: auto; }
.sh-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
.sh-scroll::-webkit-scrollbar-thumb { background: color-mix(in srgb, var(--sh-text-3) 30%, transparent); border-radius: 8px; }
.sh-kv { display: flex; gap: 6px; align-items: baseline; font-size: 12px; }
.sh-kv-k { color: var(--sh-text-3); min-width: 86px; flex: none; }
.sh-kv-v { color: var(--sh-text); word-break: break-all; }
.sh-inline-note { display: flex; align-items: flex-start; gap: 7px; font-size: 12px; line-height: 1.6; padding: 9px 11px; border-radius: 10px; background: color-mix(in srgb, var(--sh-brand) 7%, transparent); color: var(--sh-text-2); }
.sh-inline-note[data-tone="warn"] { background: color-mix(in srgb, var(--sh-warn) 12%, transparent); color: #8a5d00; }
.sh-inline-note[data-tone="danger"] { background: color-mix(in srgb, var(--sh-danger) 10%, transparent); color: #c0393e; }
body[data-ds-dark-theme] .sh-inline-note[data-tone="warn"] { color: #f0b754; }
.sh-chip-input { display: inline-flex; align-items: center; gap: 5px; padding: 3px 5px 3px 9px; border-radius: 8px; background: color-mix(in srgb, var(--sh-brand) 10%, transparent); color: var(--sh-brand); font-size: 12px; font-weight: 550; }
.sh-chip-x { appearance: none; border: none; background: transparent; color: inherit; cursor: pointer; padding: 0 3px; font-size: 14px; line-height: 1; opacity: 0.7; border-radius: 4px; }
.sh-chip-x:hover { opacity: 1; background: color-mix(in srgb, currentColor 15%, transparent); }
.sh-root details > summary { cursor: pointer; list-style: none; display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; user-select: none; }
.sh-root details > summary::-webkit-details-marker { display: none; }
.sh-root details > summary::before { content: "\u25B8"; font-size: 11px; color: var(--sh-text-3); transition: transform 0.15s; display: inline-block; }
.sh-root details[open] > summary::before { transform: rotate(90deg); }

/* ---------- modal ---------- */
.sh-overlay { position: fixed; inset: 0; z-index: 3000; background: rgba(12, 18, 36, 0.48); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 22px; animation: sh-overlay-in 0.18s ease both; }
@keyframes sh-overlay-in { from { opacity: 0; } to { opacity: 1; } }
.sh-modal { width: min(800px, 100%); max-height: 88vh; display: flex; flex-direction: column; background: var(--sh-card); border: 1px solid var(--sh-line-strong); border-radius: 18px; box-shadow: 0 30px 80px -20px rgba(8, 15, 40, 0.45); overflow: hidden; animation: sh-modal-in 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.1) both; }
@keyframes sh-modal-in { from { opacity: 0; transform: translateY(10px) scale(0.98); } to { opacity: 1; transform: none; } }
.sh-modal-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 15px 18px; border-bottom: 1px solid var(--sh-line); background: linear-gradient(180deg, color-mix(in srgb, var(--sh-brand) 6%, transparent), transparent); }
.sh-modal-title { font-size: 15.5px; font-weight: 650; display: flex; align-items: center; gap: 8px; }
.sh-modal-body { padding: 15px 18px; overflow: auto; display: flex; flex-direction: column; gap: 13px; }
.sh-modal-foot { padding: 12px 18px; border-top: 1px solid var(--sh-line); display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; background: color-mix(in srgb, var(--sh-text-3) 4%, transparent); }
.sh-stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 8px; }
.sh-stat { border: 1px solid var(--sh-line); border-radius: 12px; padding: 9px 11px; background: color-mix(in srgb, var(--sh-text-3) 3%, transparent); }
.sh-stat-num { font-size: 19px; font-weight: 700; line-height: 1.2; font-variant-numeric: tabular-nums; }
.sh-stat-label { font-size: 11px; color: var(--sh-text-3); margin-top: 1px; }
.sh-stat[data-tone="brand"] .sh-stat-num { color: var(--sh-brand); }
.sh-stat[data-tone="ok"] .sh-stat-num { color: var(--sh-ok); }
.sh-stat[data-tone="warn"] .sh-stat-num { color: #c98a05; }
.sh-stat[data-tone="danger"] .sh-stat-num { color: var(--sh-danger); }
.sh-section-title { font-size: 12.5px; font-weight: 650; margin: 0 0 6px; display: flex; align-items: center; gap: 6px; }
.sh-conflict { border: 1px solid color-mix(in srgb, var(--sh-warn) 38%, var(--sh-line)); border-radius: 12px; padding: 10px 12px; background: color-mix(in srgb, var(--sh-warn) 5%, transparent); display: flex; flex-direction: column; gap: 8px; }
.sh-conflict-top { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.sh-conflict-name { font-weight: 600; font-size: 13px; }
.sh-choice-row { display: flex; gap: 6px; flex-wrap: wrap; }
.sh-choice { height: 27px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--sh-line-strong); background: var(--sh-bg); color: var(--sh-text); font-size: 12px; cursor: pointer; transition: all 0.14s; }
.sh-choice:hover { border-color: var(--sh-brand); color: var(--sh-brand); }
.sh-choice[data-selected="true"] { background: var(--sh-brand); border-color: var(--sh-brand); color: #fff; font-weight: 600; }
.sh-result-banner { display: flex; gap: 10px; align-items: flex-start; padding: 11px 13px; border-radius: 12px; background: color-mix(in srgb, var(--sh-ok) 10%, transparent); border: 1px solid color-mix(in srgb, var(--sh-ok) 30%, transparent); }
.sh-result-banner[data-tone="danger"] { background: color-mix(in srgb, var(--sh-danger) 9%, transparent); border-color: color-mix(in srgb, var(--sh-danger) 30%, transparent); }
.sh-result-banner[data-tone="warn"] { background: color-mix(in srgb, var(--sh-warn) 10%, transparent); border-color: color-mix(in srgb, var(--sh-warn) 32%, transparent); }
.sh-result-title { font-weight: 650; font-size: 13px; }
.sh-spinner { width: 15px; height: 15px; border-radius: 50%; border: 2px solid color-mix(in srgb, currentColor 25%, transparent); border-top-color: currentColor; animation: sh-spin 0.7s linear infinite; display: inline-block; }
@keyframes sh-spin { to { transform: rotate(360deg); } }
.sh-empty { padding: 18px 10px; text-align: center; color: var(--sh-text-3); font-size: 12.5px; }
.sh-footer { font-size: 11.5px; color: var(--sh-text-3); line-height: 1.6; margin: 0 2px; }
@media (max-width: 640px) {
  .sh-hero { padding: 18px 16px; }
  .sh-card { padding: 14px; }
  .sh-grid2 { grid-template-columns: 1fr; }
  .sh-overlay { padding: 10px; }
}
`;
var STYLE_ID = "dsh-sync-helper-style";
function ensureStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) return;
  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.setAttribute("data-plugin", "dsh-sync-helper");
  el.textContent = STYLES;
  document.head.appendChild(el);
}

// src/client/index.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var name = "dsh-sync-helper";
var inject = ["slots", "locale"];
var API = "/dsh-sync-helper";
async function getJson(path) {
  const res = await fetch(`${API}${path}`, { credentials: "same-origin", headers: { accept: "application/json" } });
  let data = null;
  try {
    data = await res.json();
  } catch {
  }
  if (!res.ok) {
    const message = data?.error ?? `HTTP ${res.status}`;
    throw new Error(message);
  }
  return data;
}
async function postJson(path, body) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json", "x-dsh-sync-helper": "1", accept: "application/json" },
    body: JSON.stringify(body)
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
  }
  if (!res.ok) {
    const message = data?.error ?? `HTTP ${res.status}`;
    throw new Error(message);
  }
  return data;
}
var CATEGORY_KEYS = ["plugins", "skills", "skillState", "mcp", "agents", "settings", "memory", "pluginData", "credentials"];
function formatTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(void 0, { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
}
function Icon({ name: name2, size = 16 }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round" };
  switch (name2) {
    case "sync":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...common, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M20 11a8 8 0 0 0-14.9-3M4 4v4h4" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4" })
      ] });
    case "refresh":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...common, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M21 12a9 9 0 1 1-2.64-6.36" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M21 3v6h-6" })
      ] });
    case "folder":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...common, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" }) });
    case "branch":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...common, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "6", cy: "5", r: "2.2" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "6", cy: "19", r: "2.2" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "18", cy: "9", r: "2.2" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6 7.2v9.6M18 11.2c0 3-3 3.6-6 3.8-3 .2-6 .6-6 1.8" })
      ] });
    case "key":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...common, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "8", cy: "15", r: "4" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m11 12 9-9M17 6l3 3M14 9l2 2" })
      ] });
    case "clock":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...common, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "12", cy: "12", r: "9" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 7v5l3.2 2" })
      ] });
    case "alert":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...common, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 3.5 2.8 19.5h18.4Z" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 9.5v4.5M12 17h.01" })
      ] });
    case "check":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...common, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m4.5 12.5 5 5 10-11" }) });
    case "x":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...common, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6 6l12 12M18 6 6 18" }) });
    case "plus":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...common, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 5v14M5 12h14" }) });
    case "trash":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...common, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5" }) });
    case "package":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...common, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9Z" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m3.5 7.5 8.5 4.5 8.5-4.5M12 12v9" })
      ] });
    case "bolt":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...common, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13 2.5 4.5 13.5H11l-1 8 8.5-11H12Z" }) });
    case "lock":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...common, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "4.5", y: "10.5", width: "15", height: "10", rx: "2.2" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5" })
      ] });
    case "unlock":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...common, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "4.5", y: "10.5", width: "15", height: "10", rx: "2.2" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 10.5V7.5a4 4 0 0 1 7.6-1.7M12 14.5v2.5" })
      ] });
    case "cloud":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...common, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7 18.5a4.5 4.5 0 0 1-.8-8.93A6 6 0 0 1 17.8 8.6 4.75 4.75 0 0 1 17 18.5Z" }) });
    case "spark":
    default:
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...common, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 3.5 14 9l5.5 2-5.5 2-2 5.5-2-5.5L4.5 11 10 9Z" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M19 16.5 19.8 19l2.5.8-2.5.8L19 23l-.8-2.4-2.5-.8 2.5-.8Z" })
      ] });
  }
}
function SyncMark({ size = 24 }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7.5 9.2A5.6 5.6 0 0 1 17 7.4", stroke: "currentColor", strokeWidth: "2.1", strokeLinecap: "round" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M17.4 3.9v3.9h-3.9", stroke: "currentColor", strokeWidth: "2.1", strokeLinecap: "round", strokeLinejoin: "round" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M16.5 14.8A5.6 5.6 0 0 1 7 16.6", stroke: "currentColor", strokeWidth: "2.1", strokeLinecap: "round" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6.6 20.1v-3.9h3.9", stroke: "currentColor", strokeWidth: "2.1", strokeLinecap: "round", strokeLinejoin: "round" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "12", cy: "12", r: "1.7", fill: "currentColor" })
  ] });
}
function Switch({ checked, onChange, label, disabled }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "sh-switch", style: disabled ? { opacity: 0.6 } : void 0, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", checked, disabled, onChange: (e) => onChange(e.target.checked) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-switch-track" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })
  ] });
}
function choicesForConflict(c) {
  switch (c.kind) {
    case "first-connect-different":
    case "both-modified":
    case "local-only-different":
      return c.category === "skill" ? ["local", "remote", "both"] : ["local", "remote"];
    case "local-missing-remote-modified":
      return ["restore", "remove-remote"];
    case "local-modified-remote-removed":
      return ["local", "remove-local", "keep-local-only"];
    default:
      return [];
  }
}
var LOCAL_ONLY_FROM_REMOTE_REMOVED = (id, category) => category === "skill" || id.startsWith("skill:") ? ["local", "remove-local", "keep-local-only"] : ["local", "remove-local"];
function PlanModal({ tr, plan, loading, error, labelOf, onClose, onReload, onSynced }) {
  const [resolutions, setResolutions] = (0, import_react.useState)({});
  const [keepLocal, setKeepLocal] = (0, import_react.useState)(/* @__PURE__ */ new Set());
  const [syncing, setSyncing] = (0, import_react.useState)(false);
  const [result, setResult] = (0, import_react.useState)(null);
  (0, import_react.useEffect)(() => {
    setResolutions({});
    setKeepLocal(/* @__PURE__ */ new Set());
    setResult(null);
  }, [plan?.revisionAtPlan, plan?.firstConnect]);
  const choose = (id, choice) => {
    setResolutions((prev) => {
      const next = { ...prev };
      if (next[id] === choice) delete next[id];
      else next[id] = choice;
      return next;
    });
  };
  const runSync = async () => {
    setSyncing(true);
    try {
      const res = await postJson("/sync", {
        resolutions,
        firstConnectKeepLocal: [...keepLocal]
      });
      setResult(res);
      onSynced();
    } catch (err) {
      setResult({ ok: false, error: err.message });
    } finally {
      setSyncing(false);
    }
  };
  const p = plan?.plan;
  const summary = plan?.summary;
  const firstConnectEmpty = Boolean(plan?.firstConnect && p && p.push.length > 0 && p.pull.length === 0 && p.conflicts.length === 0);
  const pendingCount = p ? Object.keys(resolutions).length + p.both.filter((id) => resolutions[id] === "both").length : 0;
  const changes = p ? p.push.length + p.pull.length + p.removeLocal.length + p.removeRemote.length + keepLocal.size + p.both.filter((id) => resolutions[id] === "both").length : 0;
  const listOf = (ids, limit = 60) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-list sh-scroll", children: [
    ids.slice(0, limit).map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-list-item", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-chip", "data-cat": id.split(":")[0] === "skillstate" ? "skillState" : id.split(":")[0] === "data" ? "data" : id.split(":")[0] === "plugin" ? "plugins" : id.split(":")[0] === "skill" ? "skills" : id.split(":")[0] === "credential" ? "credentials" : id.split(":")[0], children: id.split(":")[0] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-item-name", title: id, children: labelOf(id) })
    ] }, id)),
    ids.length > limit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-list-item", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "sh-muted", children: [
      "+",
      ids.length - limit
    ] }) }) : null
  ] });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-overlay", onMouseDown: (e) => {
    if (e.target === e.currentTarget && !syncing) onClose();
  }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-modal", role: "dialog", "aria-modal": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-modal-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-modal-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-ico", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "sync", size: 18 }) }),
        tr("plan.title")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "sh-btn sh-btn-ghost sh-btn-sm", onClick: onClose, disabled: syncing, "aria-label": tr("btn.close"), children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "x", size: 15 }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-modal-body", children: result ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SyncResult, { tr, result, onClose }) : loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-empty", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-spinner" }),
      " ",
      tr("plan.loading")
    ] }) : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-inline-note", "data-tone": "danger", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "alert", size: 15 }),
      " ",
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })
    ] }) : !plan || !p || !summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-empty", children: tr("common.error") }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      plan.firstConnect ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-inline-note", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "spark", size: 15 }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: firstConnectEmpty ? `${tr("plan.firstConnectEmpty").replace("n", String(p.push.length))}` : tr("plan.firstConnectExisting") })
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-stat-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-stat", "data-tone": "brand", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-stat-num", children: summary.push + p.both.length }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-stat-label", children: tr("plan.summary.push") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-stat", "data-tone": "ok", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-stat-num", children: summary.pull }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-stat-label", children: tr("plan.summary.pull") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-stat", "data-tone": summary.conflicts > 0 ? "danger" : void 0, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-stat-num", children: summary.conflicts }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-stat-label", children: tr("plan.summary.conflicts") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-stat", "data-tone": summary.firstConnectCandidates > 0 ? "warn" : void 0, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-stat-num", children: summary.firstConnectCandidates }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-stat-label", children: tr("plan.summary.candidates") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-stat", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-stat-num", children: summary.localMissing }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-stat-label", children: tr("plan.summary.localMissing") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-stat", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-stat-num", children: summary.remoteRemoved }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-stat-label", children: tr("plan.summary.remoteRemoved") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-stat", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-stat-num", children: summary.inSync }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-stat-label", children: tr("plan.summary.inSync") })
        ] })
      ] }),
      p.conflicts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", { className: "sh-section-title", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-ico", style: { color: "var(--sh-danger)" }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "alert", size: 14 }) }),
          tr("plan.conflicts")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: p.conflicts.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-conflict", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-conflict-top", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-chip", "data-cat": c.category === "skill" ? "skills" : c.category === "skillState" ? "skillState" : c.category === "plugin" ? "plugins" : c.category === "data" ? "data" : c.category === "credentials" ? "credentials" : c.category === "mcp" ? "mcp" : c.category === "agent" ? "agent" : "setting", children: c.category }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-conflict-name", children: c.name }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-pill", "data-tone": "warn", children: tr(`kind.${c.kind}`) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-row sh-muted", style: { gap: 14 }, children: [
            c.localHash ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "sh-mono", children: [
              tr("plan.conflictLocal"),
              ": ",
              c.localHash.slice(0, 10)
            ] }) : null,
            c.remoteHash ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "sh-mono", children: [
              tr("plan.conflictRemote"),
              ": ",
              c.remoteHash.slice(0, 10)
            ] }) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-choice-row", children: choicesForConflict(c).map((choice) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "sh-choice", "data-selected": resolutions[c.id] === choice, onClick: () => choose(c.id, choice), children: tr(`choice.${choice}`) }, choice)) }),
          resolutions[c.id] === "both" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "sh-muted", children: [
            tr("choice.both"),
            ": ",
            tr("plan.conflictLocal"),
            " \u2192 ",
            c.name,
            "-local-",
            (c.localHash ?? "").slice(0, 6)
          ] }) : null
        ] }, c.id)) })
      ] }) : null,
      p.firstConnectCandidates.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", { className: "sh-section-title", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-ico", style: { color: "var(--sh-warn)" }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "spark", size: 14 }) }),
          tr("plan.candidates")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-list sh-scroll", children: p.firstConnectCandidates.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-list-item", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { className: "sh-checkbox", type: "checkbox", checked: keepLocal.has(id), onChange: (e) => {
            setKeepLocal((prev) => {
              const next = new Set(prev);
              if (e.target.checked) next.add(id);
              else next.delete(id);
              return next;
            });
          } }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-item-name sh-grow", title: id, children: labelOf(id) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-muted", children: tr("plan.candidateAdd") })
        ] }, id)) })
      ] }) : null,
      p.localMissing.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { className: "sh-section-title", children: tr("plan.missing") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: p.localMissing.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-list", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-list-item", style: { flexWrap: "wrap" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-item-name sh-grow", title: id, children: labelOf(id) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-choice-row", children: ["restore", "remove-remote"].map((choice) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "sh-choice", "data-selected": resolutions[id] === choice, onClick: () => choose(id, choice), children: tr(`choice.${choice}`) }, choice)) })
        ] }) }, id)) })
      ] }) : null,
      p.remoteRemoved.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { className: "sh-section-title", children: tr("plan.removed") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: p.remoteRemoved.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-list", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-list-item", style: { flexWrap: "wrap" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-item-name sh-grow", title: id, children: labelOf(id) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-choice-row", children: LOCAL_ONLY_FROM_REMOTE_REMOVED(id, "").map((choice) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "sh-choice", "data-selected": resolutions[id] === choice, onClick: () => choose(id, choice), children: tr(`choice.${choice}`) }, choice)) })
        ] }) }, id)) })
      ] }) : null,
      p.pendingUnlock.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-inline-note", "data-tone": "warn", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "lock", size: 15 }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
          tr("plan.pendingUnlock"),
          ": ",
          p.pendingUnlock.map(labelOf).join(", ")
        ] })
      ] }) : null,
      p.push.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { open: p.push.length <= 8, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", { children: [
          tr("plan.pushList"),
          " \xB7 ",
          p.push.length
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { marginTop: 8 }, children: listOf(p.push) })
      ] }) : null,
      p.pull.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { open: p.pull.length <= 8, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", { children: [
          tr("plan.pullList"),
          " \xB7 ",
          p.pull.length
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { marginTop: 8 }, children: listOf(p.pull) })
      ] }) : null,
      changes === 0 && p.conflicts.length === 0 && p.localMissing.length === 0 && p.remoteRemoved.length === 0 && p.pendingUnlock.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-inline-note", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "check", size: 15 }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tr("plan.noChanges") })
      ] }) : null
    ] }) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-modal-foot", children: result ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "sh-btn sh-btn-ghost", onClick: onReload, disabled: syncing, children: tr("btn.refresh") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "sh-btn sh-btn-primary", onClick: onClose, children: tr("btn.close") })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-muted sh-grow", style: { textAlign: "left" }, children: tr("footer.text") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "sh-btn sh-btn-ghost", onClick: onClose, disabled: syncing, children: tr("btn.cancel") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: "sh-btn sh-btn-ghost", onClick: onReload, disabled: syncing || loading, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "refresh", size: 14 }),
        tr("btn.refresh")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "sh-btn sh-btn-primary", onClick: runSync, disabled: syncing || loading || !p, children: syncing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-spinner" }),
        " ",
        tr("plan.syncing")
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "sync", size: 15 }),
        tr("btn.confirmSync")
      ] }) })
    ] }) })
  ] }) });
}
function SyncResult({ tr, result, onClose }) {
  const tone = result.ok ? result.manual && result.manual.length > 0 ? "warn" : void 0 : "danger";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-result-banner", "data-tone": tone, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-ico", style: { marginTop: 1 }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: result.ok ? "check" : "alert", size: 18 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { flex: 1, minWidth: 0 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-result-title", children: result.ok ? result.manual && result.manual.length > 0 ? tr("plan.syncPartial") : tr("plan.syncDone") : tr("plan.syncFailed") }),
        result.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-muted", children: [
          tr("plan.resultCounts", { pushed: result.pushed?.length ?? 0, pulled: result.pulled?.length ?? 0 }),
          " \xB7 r",
          result.revision ?? 0
        ] }) : null,
        result.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-muted", style: { color: "var(--sh-danger)", marginTop: 3 }, children: result.error }) : null
      ] })
    ] }),
    result.needsRestart ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-inline-note", "data-tone": "warn", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "bolt", size: 15 }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tr("plan.needsRestart") })
    ] }) : null,
    result.manual && result.manual.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", { className: "sh-section-title", children: [
        tr("plan.manualTitle"),
        " \xB7 ",
        result.manual.length
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-list", children: result.manual.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-list-item", style: { alignItems: "flex-start" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-ico", style: { color: "var(--sh-warn)", marginTop: 2 }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "alert", size: 14 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { flex: 1, minWidth: 0 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-item-name", children: m.name }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-item-sub", style: { whiteSpace: "normal" }, children: tr(`plan.reason.${m.reason}`) }),
          m.hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-muted sh-mono", style: { whiteSpace: "pre-wrap", marginTop: 3, wordBreak: "break-word" }, children: m.hint }) : null
        ] })
      ] }, `${m.id}-${i}`)) })
    ] }) : null,
    result.plan && result.plan.conflicts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-inline-note", "data-tone": "warn", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "alert", size: 15 }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
        tr("status.conflicts"),
        " \xB7 ",
        result.plan.conflicts.map((c) => c.name).join(", ")
      ] })
    ] }) : null
  ] });
}
function makeTr(t) {
  return (key, params) => {
    let text = "";
    try {
      text = t(key);
    } catch {
      text = "";
    }
    if (!text || text === key) text = dictionaries.zh[key] ?? key;
    if (params) for (const [k, v] of Object.entries(params)) text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
    return text;
  };
}
function SyncPanel({ t }) {
  const tr = (0, import_react.useMemo)(() => makeTr(t), [t]);
  const [status, setStatus] = (0, import_react.useState)(null);
  const [settings, setSettings] = (0, import_react.useState)(null);
  const settingsRef = (0, import_react.useRef)(null);
  const [inventory, setInventory] = (0, import_react.useState)([]);
  const [history, setHistory] = (0, import_react.useState)([]);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [fatal, setFatal] = (0, import_react.useState)(null);
  const [toast, setToast] = (0, import_react.useState)(null);
  const [plan, setPlan] = (0, import_react.useState)(null);
  const [planError, setPlanError] = (0, import_react.useState)(null);
  const [planLoading, setPlanLoading] = (0, import_react.useState)(false);
  const [modalOpen, setModalOpen] = (0, import_react.useState)(false);
  const [busy, setBusy] = (0, import_react.useState)(null);
  const [destType, setDestType] = (0, import_react.useState)("folder");
  const [folderPath, setFolderPath] = (0, import_react.useState)("");
  const [gitUrl, setGitUrl] = (0, import_react.useState)("");
  const [gitBranch, setGitBranch] = (0, import_react.useState)("");
  const [testResult, setTestResult] = (0, import_react.useState)(null);
  const destInited = (0, import_react.useRef)(false);
  const [rootInput, setRootInput] = (0, import_react.useState)("");
  const [timeInput, setTimeInput] = (0, import_react.useState)("");
  const [itemFilter, setItemFilter] = (0, import_react.useState)("all");
  const [vaultPass, setVaultPass] = (0, import_react.useState)("");
  const [vaultError, setVaultError] = (0, import_react.useState)(null);
  const [vaultBusy, setVaultBusy] = (0, import_react.useState)(false);
  const saveChain = (0, import_react.useRef)(Promise.resolve());
  const loadPlanRef = (0, import_react.useRef)(async () => void 0);
  const flash = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => cur === msg ? null : cur), 2200);
  };
  const loadPlan = (0, import_react.useCallback)(async () => {
    const cur = settingsRef.current;
    if (!cur || !cur.destination) {
      setPlan(null);
      setPlanError(null);
      return;
    }
    setPlanLoading(true);
    try {
      const res = await getJson("/plan");
      if (res.ok) {
        setPlan(res);
        setPlanError(null);
      } else {
        setPlan(null);
        setPlanError(res.error ?? "preview failed");
      }
    } catch (err) {
      setPlan(null);
      setPlanError(err.message);
    } finally {
      setPlanLoading(false);
    }
  }, []);
  loadPlanRef.current = loadPlan;
  const refresh = (0, import_react.useCallback)(async () => {
    try {
      const [st, inv, hist] = await Promise.all([
        getJson("/status"),
        getJson("/inventory"),
        getJson("/history")
      ]);
      setStatus(st);
      setSettings((prev) => {
        settingsRef.current = st.settings;
        return st.settings;
      });
      setInventory(inv.items ?? []);
      setHistory(hist.history ?? []);
      setFatal(null);
      if (!destInited.current) {
        destInited.current = true;
        const d = st.settings.destination;
        if (d?.type === "folder") {
          setDestType("folder");
          setFolderPath(d.path);
        } else if (d?.type === "git") {
          setDestType("git");
          setGitUrl(d.url);
          setGitBranch(d.branch ?? "");
        }
      }
      void loadPlanRef.current();
    } catch (err) {
      setFatal(err.message);
    } finally {
      setLoading(false);
    }
  }, []);
  (0, import_react.useEffect)(() => {
    void refresh();
  }, [refresh]);
  const patchSettings = (mutator) => {
    const cur = settingsRef.current;
    if (!cur) return;
    const next = mutator(cur);
    settingsRef.current = next;
    setSettings(next);
    setTestResult(null);
    saveChain.current = saveChain.current.then(async () => {
      try {
        const payload = settingsRef.current;
        if (!payload) return;
        await postJson("/settings", { settings: payload });
        const st = await getJson("/status");
        if (settingsRef.current === payload) {
          settingsRef.current = st.settings;
          setSettings(st.settings);
        }
        setStatus((prev) => prev ? { ...prev, settings: settingsRef.current ?? prev.settings, profiles: st.profiles, state: st.state } : st);
        void loadPlanRef.current();
      } catch (err) {
        setPlanError(err.message);
        flash(err.message);
      }
    });
  };
  const syncNow = () => {
    setModalOpen(true);
    void loadPlan();
  };
  const testDestination = async () => {
    const destination = destType === "folder" ? { type: "folder", path: folderPath.trim() } : { type: "git", url: gitUrl.trim(), branch: gitBranch.trim() || void 0 };
    if (destination.type === "folder" && !destination.path) return;
    if (destination.type === "git" && !destination.url) return;
    setBusy("test");
    setTestResult(null);
    try {
      const res = await postJson("/destination/test", { destination });
      setTestResult(res);
    } catch (err) {
      setTestResult({ ok: false, error: err.message, probe: { reachable: false, label: "", error: err.message } });
    } finally {
      setBusy(null);
    }
  };
  const saveDestination = async () => {
    const destination = destType === "folder" ? { type: "folder", path: folderPath.trim() } : { type: "git", url: gitUrl.trim(), branch: gitBranch.trim() || void 0 };
    if (destination.type === "folder" && !destination.path) return;
    if (destination.type === "git" && !destination.url) return;
    patchSettings((s) => ({ ...s, destination }));
    setBusy("save");
    try {
      await saveChain.current;
      flash(tr("btn.saved"));
      void refresh();
    } finally {
      setBusy(null);
    }
  };
  const toggleLocalOnly = async (item) => {
    try {
      await postJson("/items/update", { id: item.id, localOnly: !item.localOnly });
      await refresh();
    } catch (err) {
      flash(err.message);
    }
  };
  const unlockVault = async () => {
    if (!vaultPass) return;
    setVaultBusy(true);
    setVaultError(null);
    try {
      const res = await postJson("/vault/unlock", { passphrase: vaultPass });
      if (!res.ok) {
        setVaultError(res.error ?? tr("vault.wrong"));
      } else {
        setVaultPass("");
        flash(tr("vault.statusUnlocked"));
        await refresh();
      }
    } catch (err) {
      setVaultError(err.message);
    } finally {
      setVaultBusy(false);
    }
  };
  const lockVault = async () => {
    setVaultBusy(true);
    try {
      await postJson("/vault/lock", {});
      await refresh();
    } catch (err) {
      setVaultError(err.message);
    } finally {
      setVaultBusy(false);
    }
  };
  const addRoot = () => {
    const value = rootInput.trim();
    if (!value || !settings) return;
    if (settings.workspaceRoots.includes(value)) return;
    patchSettings((s) => ({ ...s, workspaceRoots: [...s.workspaceRoots, value] }));
    setRootInput("");
  };
  const addTime = () => {
    const value = timeInput.trim();
    if (!/^\d{1,2}:\d{2}$/.test(value)) return;
    const [h, m] = value.split(":").map(Number);
    if (h > 23 || m > 59) return;
    const normalized = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    if (settings?.autoSync.dailyTimes.includes(normalized)) return;
    patchSettings((s) => ({ ...s, autoSync: { ...s.autoSync, dailyTimes: [...s.autoSync.dailyTimes, normalized].sort() } }));
    setTimeInput("");
  };
  const catOn = (cat) => settings?.categories[cat] === true;
  const filteredItems = (0, import_react.useMemo)(() => {
    if (itemFilter === "all") return inventory;
    if (itemFilter === "localOnly") return inventory.filter((i) => i.localOnly);
    const prefix = itemFilter === "skills" ? "skill:" : itemFilter === "plugins" ? "plugin:" : itemFilter === "settings" ? "setting:" : `${itemFilter}:`;
    return inventory.filter((i) => i.id.startsWith(prefix) || itemFilter === "data" && i.id.startsWith("data:") || itemFilter === "skills" && i.id.startsWith("skill:"));
  }, [inventory, itemFilter]);
  const labelOf = (0, import_react.useCallback)(
    (id) => {
      const inv = inventory.find((i) => i.id === id);
      if (inv) return inv.name;
      const planItem = plan?.plan.conflicts.find((c) => c.id === id) ?? null;
      if (planItem) return planItem.name;
      if (id.startsWith("skill:user:")) return id.slice("skill:user:".length);
      if (id.startsWith("skillstate:")) return id.slice("skillstate:".length);
      if (id.startsWith("credentials:")) return "vault";
      const parts = id.split(":");
      return parts[parts.length - 1] || id;
    },
    [inventory, plan]
  );
  const modalPlan = modalOpen ? plan : null;
  const last = status?.state.lastSync;
  const running = status?.state.running === true;
  const hasDest = Boolean(settings?.destination);
  const conflictsCount = status?.state.lastSync?.conflicts ?? 0;
  const hasError = status?.state.lastError;
  let statusText = tr("status.notConfigured");
  let statusTone = "idle";
  if (running) {
    statusText = tr("status.syncing");
    statusTone = "running";
  } else if (status?.state.pendingUnlock) {
    statusText = tr("vault.statusLocked");
    statusTone = "warn";
  } else if (hasError) {
    statusText = tr("status.error");
    statusTone = "danger";
  } else if (planError) {
    statusText = planError;
    statusTone = "warn";
  } else if (hasDest) {
    statusText = conflictsCount > 0 || plan && plan.plan.conflicts.length > 0 ? tr("status.conflicts") : tr("status.ready");
    statusTone = statusText === tr("status.conflicts") ? "warn" : "ok";
  }
  const vaultEnabled = settings?.categories.credentials === true && settings?.credentials.enabled === true;
  const vaultUnlocked = status?.state.vault?.unlocked === true;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-root", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-hero", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-hero-top", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-hero-logo", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SyncMark, { size: 26 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { className: "sh-hero-title", children: tr("hero.title") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "sh-hero-badge", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "spark", size: 11 }),
            tr("hero.badge")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "sh-hero-sub", children: tr("hero.subtitle") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-hero-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: "sh-btn sh-btn-primary", onClick: syncNow, disabled: running || busy === "test" || loading, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "sync", size: 15 }),
          tr("btn.syncNow")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: "sh-btn sh-btn-ghost", onClick: () => void refresh(), disabled: loading, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "refresh", size: 14 }),
          tr("btn.refresh")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "sh-hero-status", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-dot", "data-tone": statusTone }),
          statusText
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "sh-hero-meta", children: [
          tr("status.lastSync"),
          ": ",
          last ? `${formatTime(last.at)} \xB7 ${tr(`history.summary.${last.summaryKey ?? (last.ok ? "synced" : "failed")}`)}` : tr("status.never"),
          status ? ` \xB7 ${status.device.name}` : ""
        ] })
      ] })
    ] }),
    fatal ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-inline-note", "data-tone": "danger", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "alert", size: 15 }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: fatal })
    ] }) : null,
    toast ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-inline-note", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "check", size: 15 }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: toast })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "sh-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-card-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { className: "sh-card-title", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-ico", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "cloud", size: 17 }) }),
          tr("section.destination.title")
        ] }),
        hasDest ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-pill", "data-tone": "info", children: settings?.destination?.type === "git" ? "Git" : "Folder" }) : null
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "sh-desc", children: tr("section.destination.desc") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-row", style: { marginBottom: 10 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: "sh-btn sh-btn-sm", "data-selected": destType === "folder", onClick: () => {
          setDestType("folder");
          setTestResult(null);
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "folder", size: 14 }),
          tr("dest.type.folder")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: "sh-btn sh-btn-sm", "data-selected": destType === "git", onClick: () => {
          setDestType("git");
          setTestResult(null);
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "branch", size: 14 }),
          tr("dest.type.git")
        ] })
      ] }),
      destType === "folder" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: "sh-label", children: tr("dest.folder.label") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { className: "sh-input sh-mono", value: folderPath, onChange: (e) => {
          setFolderPath(e.target.value);
          setTestResult(null);
        }, placeholder: tr("dest.folder.placeholder"), spellCheck: false }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "sh-desc", style: { marginTop: 7 }, children: tr("dest.folder.hint") })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-row sh-row-top", style: { marginBottom: 9 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-field", style: { flexBasis: 380 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: "sh-label", children: tr("dest.git.url") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { className: "sh-input sh-mono", value: gitUrl, onChange: (e) => {
              setGitUrl(e.target.value);
              setTestResult(null);
            }, placeholder: tr("dest.git.urlPlaceholder"), spellCheck: false })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-field", style: { flex: "0 1 220px" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: "sh-label", children: tr("dest.git.branch") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { className: "sh-input sh-mono", value: gitBranch, onChange: (e) => {
              setGitBranch(e.target.value);
              setTestResult(null);
            }, placeholder: "main", spellCheck: false })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "sh-desc", style: { marginTop: 0 }, children: tr("dest.git.hint") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: "sh-btn sh-btn-primary", onClick: () => void saveDestination(), disabled: busy === "save" || !hasDest && false || (destType === "folder" ? !folderPath.trim() : !gitUrl.trim()), children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "check", size: 14 }),
          busy === "save" ? tr("btn.saved") : tr("btn.save")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "sh-btn", onClick: () => void testDestination(), disabled: busy === "test" || (destType === "folder" ? !folderPath.trim() : !gitUrl.trim()), children: busy === "test" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-spinner" }),
          " ",
          tr("btn.testing")
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "bolt", size: 14 }),
          tr("btn.test")
        ] }) }),
        testResult ? testResult.ok && testResult.probe ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-pill", "data-tone": testResult.probe.reachable ? "ok" : "danger", children: testResult.probe.reachable ? testResult.probe.empty ? tr("dest.emptySpace") : tr("dest.existingSpace", { items: testResult.probe.items ?? 0, rev: testResult.probe.revision ?? 0, time: formatTime(testResult.probe.updatedAt) }) : `${tr("dest.testFail")}: ${testResult.probe.error ?? ""}` }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "sh-pill", "data-tone": "danger", children: [
          tr("dest.testFail"),
          ": ",
          testResult.error ?? testResult.probe?.error ?? ""
        ] }) : null
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "sh-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { className: "sh-card-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-ico", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "package", size: 17 }) }),
        tr("section.content.title")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "sh-desc", children: tr("section.content.desc") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { marginBottom: 13 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "sh-label", children: [
          tr("content.profiles"),
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "sh-muted", style: { fontWeight: 400 }, children: [
            "\xB7 ",
            tr("content.activeNote")
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-row", children: [
          status?.profiles.map((p) => {
            const isActive = p === status.dsh.activeProfile;
            const checked = isActive || (settings?.profiles.includes(p) ?? false);
            return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "sh-switch", style: { padding: "4px 9px", borderRadius: 9, border: "1px solid var(--sh-line)", background: checked ? "color-mix(in srgb, var(--sh-brand) 8%, transparent)" : "transparent" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", checked, disabled: isActive, onChange: (e) => patchSettings((s) => ({ ...s, profiles: e.target.checked ? [.../* @__PURE__ */ new Set([...s.profiles, p])] : s.profiles.filter((x) => x !== p) })) }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-switch-track", style: { transform: "scale(0.86)" } }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-mono", children: p }),
              isActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-chip", "data-cat": "setting", children: status.dsh.activeProfile === p ? "active" : "" }) : null
            ] }, p);
          }),
          !status?.profiles.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-muted", children: tr("content.noProfiles") }) : null
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-grid2", style: { marginBottom: 14 }, children: CATEGORY_KEYS.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "sh-cat", "data-on": catOn(cat), children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", checked: catOn(cat), onChange: (e) => patchSettings((s) => ({ ...s, categories: { ...s.categories, [cat]: e.target.checked } })) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { minWidth: 0 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-cat-title", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-chip", "data-cat": cat, children: cat === "pluginData" ? "data" : cat === "skillState" ? "state" : cat === "agents" ? "agent" : cat === "settings" ? "setting" : cat }),
            tr(`cat.${cat}`)
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-cat-desc", children: tr(`cat.${cat}.desc`) })
        ] })
      ] }, cat)) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { marginBottom: 13 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: "sh-label", children: tr("content.workspaceRoots") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-row", style: { marginBottom: 6 }, children: settings?.workspaceRoots.map((root) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "sh-chip-input sh-mono", children: [
          root,
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "sh-chip-x", onClick: () => patchSettings((s) => ({ ...s, workspaceRoots: s.workspaceRoots.filter((r) => r !== root) })), "aria-label": tr("btn.remove"), children: "\xD7" })
        ] }, root)) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { className: "sh-input sh-mono sh-grow", value: rootInput, onChange: (e) => setRootInput(e.target.value), onKeyDown: (e) => {
            if (e.key === "Enter") addRoot();
          }, placeholder: tr("content.workspaceRoots.placeholder"), spellCheck: false }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: "sh-btn", onClick: addRoot, disabled: !rootInput.trim(), children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "plus", size: 14 }),
            tr("btn.add")
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "sh-desc", style: { marginTop: 6, marginBottom: 0 }, children: tr("content.workspaceRoots.hint") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { open: true, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", { children: [
          tr("content.items"),
          " \xB7 ",
          inventory.length
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "sh-desc", style: { marginTop: 8 }, children: tr("content.itemsHint") }),
        vaultEnabled && !vaultUnlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-inline-note", "data-tone": "warn", style: { marginBottom: 8 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "lock", size: 14 }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tr("content.unlockFirst") })
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-row", style: { marginBottom: 8 }, children: [
          ["all", tr("content.filterAll")],
          ["plugins", tr("cat.plugins")],
          ["skills", tr("cat.skills")],
          ["mcp", tr("cat.mcp")],
          ["settings", tr("cat.settings")],
          ["data", tr("cat.memory") + " / " + tr("cat.pluginData")],
          ["credentials", tr("cat.credentials")],
          ["localOnly", tr("content.localOnlyShort")]
        ].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "sh-btn sh-btn-sm", "data-selected": itemFilter === key, onClick: () => setItemFilter(key), children: label }, key)) }),
        filteredItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-empty", children: tr("content.itemsEmpty") }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-list sh-scroll", children: filteredItems.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-list-item", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-chip", "data-cat": item.category === "data" ? "data" : item.category === "agent" ? "agent" : item.category === "setting" ? "setting" : item.category === "skillState" ? "skillState" : item.category === "plugin" ? "plugins" : item.category === "skill" ? "skills" : item.category === "credentials" ? "credentials" : "mcp", children: item.category === "plugin" ? "plugin" : item.category === "skill" ? "skill" : item.category === "skillState" ? "state" : item.category === "setting" ? "setting" : item.category === "agent" ? "agent" : item.category === "data" ? item.meta.source === "memory" ? "memory" : "data" : item.category }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { flex: 1, minWidth: 0 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-item-name", title: item.id, children: item.name }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-item-sub", title: item.originPath ?? item.id, children: [
              String(item.meta.source ?? ""),
              item.meta.version ? ` \xB7 v${String(item.meta.version)}` : "",
              item.meta.description ? ` \xB7 ${String(item.meta.description)}` : "",
              item.meta.machineBound ? " \xB7 machine-bound" : ""
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "sh-btn sh-btn-sm", "data-selected": item.localOnly, onClick: () => void toggleLocalOnly(item), title: tr("content.localOnlyHint") ?? tr("content.localOnly"), children: item.localOnly ? tr("content.localOnly") : tr("content.localOnlyShort") })
        ] }, item.id)) })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "sh-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { className: "sh-card-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-ico", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "clock", size: 17 }) }),
        tr("section.auto.title")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "sh-desc", children: tr("section.auto.desc") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-row", style: { marginBottom: 12 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, { checked: settings?.autoSync.enabled ?? false, onChange: (v) => patchSettings((s) => ({ ...s, autoSync: { ...s.autoSync, enabled: v } })), label: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: tr("auto.enabled") }) }),
        status?.state.nextRunAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "sh-pill", "data-tone": "info", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "clock", size: 12 }),
          tr("auto.nextRun", { time: formatTime(status.state.nextRunAt) })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-pill", "data-tone": "muted", children: tr("auto.never") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-row sh-row-top", style: { marginBottom: 12 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-field", style: { flex: "0 1 210px" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: "sh-label", children: tr("auto.every") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { className: "sh-input", type: "number", min: 0, max: 1440, value: settings?.autoSync.everyMinutes ?? "", placeholder: "30", onChange: (e) => {
            const raw = e.target.value.trim();
            const n = raw === "" ? null : Math.max(0, Math.min(1440, Math.floor(Number(raw))));
            patchSettings((s) => ({ ...s, autoSync: { ...s.autoSync, everyMinutes: n === 0 ? null : n } }));
          } }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-muted", style: { marginTop: 4 }, children: tr("auto.everyHint") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-field", style: { flex: "1 1 340px" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: "sh-label", children: tr("auto.daily") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-row", style: { marginBottom: 6 }, children: [
            settings?.autoSync.dailyTimes.map((tm) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "sh-chip-input sh-mono", children: [
              tm,
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "sh-chip-x", onClick: () => patchSettings((s) => ({ ...s, autoSync: { ...s.autoSync, dailyTimes: s.autoSync.dailyTimes.filter((x) => x !== tm) } })), "aria-label": tr("btn.remove"), children: "\xD7" })
            ] }, tm)),
            !settings?.autoSync.dailyTimes.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-muted", children: tr("common.none") }) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { className: "sh-input sh-mono", style: { width: 110 }, type: "time", value: timeInput, onChange: (e) => setTimeInput(e.target.value) }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: "sh-btn sh-btn-sm", onClick: addTime, disabled: !timeInput, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "plus", size: 13 }),
              tr("auto.addTime")
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-muted", children: tr("auto.dailyHint") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-row", style: { gap: 18, marginBottom: 10 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, { checked: settings?.autoSync.onStartup ?? true, onChange: (v) => patchSettings((s) => ({ ...s, autoSync: { ...s.autoSync, onStartup: v } })), label: tr("auto.startup") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, { checked: settings?.autoSync.onExit ?? true, onChange: (v) => patchSettings((s) => ({ ...s, autoSync: { ...s.autoSync, onExit: v } })), label: tr("auto.exit") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, { checked: settings?.autoSync.autoApplyLowRisk ?? true, onChange: (v) => patchSettings((s) => ({ ...s, autoSync: { ...s.autoSync, autoApplyLowRisk: v } })), label: tr("auto.lowRisk") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "sh-desc", style: { marginTop: 6, marginBottom: 0 }, children: tr("auto.lowRiskHint") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "sh-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-card-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { className: "sh-card-title", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-ico", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: vaultUnlocked ? "unlock" : "lock", size: 17 }) }),
          tr("vault.title")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-pill", "data-tone": vaultUnlocked ? "ok" : vaultEnabled ? "warn" : "muted", children: vaultEnabled ? vaultUnlocked ? tr("vault.statusUnlocked") : tr("vault.statusLocked") : tr("common.off") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "sh-desc", children: tr("vault.desc") }),
      !vaultEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-inline-note", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "key", size: 15 }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tr("vault.disabledHint") })
      ] }) : vaultUnlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "sh-pill", "data-tone": "ok", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "unlock", size: 12 }),
          tr("vault.statusUnlocked")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: "sh-btn", onClick: () => void lockVault(), disabled: vaultBusy, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "lock", size: 14 }),
          tr("btn.lock")
        ] })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { className: "sh-input sh-grow", style: { maxWidth: 340 }, type: "password", autoComplete: "off", value: vaultPass, onChange: (e) => {
            setVaultPass(e.target.value);
            setVaultError(null);
          }, onKeyDown: (e) => {
            if (e.key === "Enter") void unlockVault();
          }, placeholder: tr("vault.passphrasePlaceholder") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: "sh-btn sh-btn-primary", onClick: () => void unlockVault(), disabled: vaultBusy || !vaultPass, children: [
            vaultBusy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-spinner" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "unlock", size: 14 }),
            tr("btn.unlock")
          ] })
        ] }),
        vaultError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-muted", style: { color: "var(--sh-danger)", marginTop: 6 }, children: vaultError === "wrong passphrase" ? tr("vault.wrong") : vaultError }) : null
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "sh-desc", style: { marginTop: 9, marginBottom: 0 }, children: tr("vault.sessionHint") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "sh-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { className: "sh-card-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-ico", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "clock", size: 17 }) }),
        tr("history.title")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { height: 10 } }),
      history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-empty", children: tr("history.empty") }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sh-list", children: [...history].reverse().slice(0, 12).map((rec) => {
        const tone = rec.ok ? rec.summaryKey === "conflicts" || rec.summaryKey === "manual" ? "warn" : "ok" : "danger";
        return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "sh-list-item", style: { flexWrap: "wrap" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-pill", "data-tone": tone, children: rec.ok ? tr("common.on") : tr("common.off") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-item-name", children: tr(`history.summary.${rec.summaryKey ?? (rec.ok ? "synced" : "failed")}`) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "sh-muted", children: [
            tr(`trigger.${rec.trigger}`),
            " \xB7 ",
            formatTime(rec.at)
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-grow" }),
          rec.pushed > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-chip", children: tr("history.pushed", { n: rec.pushed }) }) : null,
          rec.pulled > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-chip", children: tr("history.pulled", { n: rec.pulled }) }) : null,
          rec.conflicts > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-pill", "data-tone": "warn", children: tr("history.conflicts", { n: rec.conflicts }) }) : null,
          rec.revision ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "sh-muted sh-mono", children: [
            "r",
            rec.revision
          ] }) : null,
          rec.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-muted", style: { color: "var(--sh-danger)", width: "100%", whiteSpace: "normal" }, children: rec.error }) : null
        ] }, rec.id);
      }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "sh-footer", children: tr("footer.text") }),
    modalOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      PlanModal,
      {
        tr,
        plan: modalPlan,
        loading: planLoading,
        error: planError,
        labelOf,
        onClose: () => setModalOpen(false),
        onReload: () => void loadPlan(),
        onSynced: () => void refresh()
      }
    ) : null
  ] });
}
function apply(ctx) {
  ensureStyles();
  ctx.effect(() => ctx.locale.register(NS, dictionaries), "dsh-sync-helper: dictionaries");
  const t = ctx.locale.bind(NS);
  ctx.effect(
    () => ctx.slots.inject(
      "settings.section",
      () => ctx.slots.register(
        {
          name: "settings.section",
          id: "dsh-sync-helper",
          order: 22,
          label: () => t("entry.label"),
          locale: NS,
          inject: () => ({ t })
        },
        (props) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SyncPanel, { t: props?.t ?? t })
      )
    ),
    "dsh-sync-helper: settings section"
  );
  ctx.effect(
    () => ctx.slots.inject(
      "settings.section.icon",
      () => ctx.slots.register({ name: "settings.section.icon", id: "dsh-sync-helper", order: 22, inject: () => ({}) }, ({ size = 16 }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { display: "inline-flex" }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SyncMark, { size }) }))
    ),
    "dsh-sync-helper: settings icon"
  );
}

		return module.exports;
	}
});
