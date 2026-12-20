import { createRequire as __dshSyncCreateRequire } from 'node:module'; const require = __dshSyncCreateRequire(import.meta.url);

// src/server/index.ts
import { join as join15 } from "node:path";

// src/server/vault.ts
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";
import { existsSync as existsSync2, mkdirSync, readdirSync, readFileSync as readFileSync2, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// src/core/canonical.ts
import { createHash } from "node:crypto";
function canonicalJson(value) {
  return JSON.stringify(sortValue(value));
}
function sortValue(value) {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) {
    return value.map((entry) => entry === void 0 ? null : sortValue(entry));
  }
  if (value instanceof Date) return value.toISOString();
  if (Buffer.isBuffer(value) || ArrayBuffer.isView(value)) {
    const view = value;
    return Buffer.from(view.buffer, view.byteOffset, view.byteLength).toString("base64");
  }
  const record = value;
  const out = {};
  for (const key of Object.keys(record).sort()) {
    const entry = record[key];
    if (entry === void 0 || typeof entry === "function" || typeof entry === "symbol") continue;
    out[key] = sortValue(entry);
  }
  return out;
}
function sha256Hex(data) {
  return createHash("sha256").update(data).digest("hex");
}
function shortHash(value, length = 12) {
  return sha256Hex(value).slice(0, length);
}

// node_modules/js-yaml/dist/js-yaml.mjs
function getDefaultExportFromCjs(x) {
  return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, "default") ? x["default"] : x;
}
var jsYaml = {};
var loader = {};
var common = {};
var hasRequiredCommon;
function requireCommon() {
  if (hasRequiredCommon) return common;
  hasRequiredCommon = 1;
  function isNothing(subject) {
    return typeof subject === "undefined" || subject === null;
  }
  function isObject(subject) {
    return typeof subject === "object" && subject !== null;
  }
  function toArray(sequence) {
    if (Array.isArray(sequence)) return sequence;
    else if (isNothing(sequence)) return [];
    return [sequence];
  }
  function extend(target, source) {
    if (source) {
      const sourceKeys = Object.keys(source);
      for (let index = 0, length = sourceKeys.length; index < length; index += 1) {
        const key = sourceKeys[index];
        target[key] = source[key];
      }
    }
    return target;
  }
  function repeat(string, count) {
    let result = "";
    for (let cycle = 0; cycle < count; cycle += 1) {
      result += string;
    }
    return result;
  }
  function isNegativeZero(number) {
    return number === 0 && Number.NEGATIVE_INFINITY === 1 / number;
  }
  common.isNothing = isNothing;
  common.isObject = isObject;
  common.toArray = toArray;
  common.repeat = repeat;
  common.isNegativeZero = isNegativeZero;
  common.extend = extend;
  return common;
}
var exception;
var hasRequiredException;
function requireException() {
  if (hasRequiredException) return exception;
  hasRequiredException = 1;
  function formatError(exception2, compact) {
    let where = "";
    const message = exception2.reason || "(unknown reason)";
    if (!exception2.mark) return message;
    if (exception2.mark.name) {
      where += 'in "' + exception2.mark.name + '" ';
    }
    where += "(" + (exception2.mark.line + 1) + ":" + (exception2.mark.column + 1) + ")";
    if (!compact && exception2.mark.snippet) {
      where += "\n\n" + exception2.mark.snippet;
    }
    return message + " " + where;
  }
  function YAMLException2(reason, mark) {
    Error.call(this);
    this.name = "YAMLException";
    this.reason = reason;
    this.mark = mark;
    this.message = formatError(this, false);
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    } else {
      this.stack = new Error().stack || "";
    }
  }
  YAMLException2.prototype = Object.create(Error.prototype);
  YAMLException2.prototype.constructor = YAMLException2;
  YAMLException2.prototype.toString = function toString(compact) {
    return this.name + ": " + formatError(this, compact);
  };
  exception = YAMLException2;
  return exception;
}
var snippet;
var hasRequiredSnippet;
function requireSnippet() {
  if (hasRequiredSnippet) return snippet;
  hasRequiredSnippet = 1;
  const common2 = requireCommon();
  function getLine(buffer, lineStart, lineEnd, position, maxLineLength) {
    let head = "";
    let tail2 = "";
    const maxHalfLength = Math.floor(maxLineLength / 2) - 1;
    if (position - lineStart > maxHalfLength) {
      head = " ... ";
      lineStart = position - maxHalfLength + head.length;
    }
    if (lineEnd - position > maxHalfLength) {
      tail2 = " ...";
      lineEnd = position + maxHalfLength - tail2.length;
    }
    return {
      str: head + buffer.slice(lineStart, lineEnd).replace(/\t/g, "\u2192") + tail2,
      pos: position - lineStart + head.length
      // relative position
    };
  }
  function padStart(string, max) {
    return common2.repeat(" ", max - string.length) + string;
  }
  function makeSnippet(mark, options) {
    options = Object.create(options || null);
    if (!mark.buffer) return null;
    if (!options.maxLength) options.maxLength = 79;
    if (typeof options.indent !== "number") options.indent = 1;
    if (typeof options.linesBefore !== "number") options.linesBefore = 3;
    if (typeof options.linesAfter !== "number") options.linesAfter = 2;
    const re = /\r?\n|\r|\0/g;
    const lineStarts = [0];
    const lineEnds = [];
    let match;
    let foundLineNo = -1;
    while (match = re.exec(mark.buffer)) {
      lineEnds.push(match.index);
      lineStarts.push(match.index + match[0].length);
      if (mark.position <= match.index && foundLineNo < 0) {
        foundLineNo = lineStarts.length - 2;
      }
    }
    if (foundLineNo < 0) foundLineNo = lineStarts.length - 1;
    let result = "";
    const lineNoLength = Math.min(mark.line + options.linesAfter, lineEnds.length).toString().length;
    const maxLineLength = options.maxLength - (options.indent + lineNoLength + 3);
    for (let i = 1; i <= options.linesBefore; i++) {
      if (foundLineNo - i < 0) break;
      const line2 = getLine(
        mark.buffer,
        lineStarts[foundLineNo - i],
        lineEnds[foundLineNo - i],
        mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo - i]),
        maxLineLength
      );
      result = common2.repeat(" ", options.indent) + padStart((mark.line - i + 1).toString(), lineNoLength) + " | " + line2.str + "\n" + result;
    }
    const line = getLine(mark.buffer, lineStarts[foundLineNo], lineEnds[foundLineNo], mark.position, maxLineLength);
    result += common2.repeat(" ", options.indent) + padStart((mark.line + 1).toString(), lineNoLength) + " | " + line.str + "\n";
    result += common2.repeat("-", options.indent + lineNoLength + 3 + line.pos) + "^\n";
    for (let i = 1; i <= options.linesAfter; i++) {
      if (foundLineNo + i >= lineEnds.length) break;
      const line2 = getLine(
        mark.buffer,
        lineStarts[foundLineNo + i],
        lineEnds[foundLineNo + i],
        mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo + i]),
        maxLineLength
      );
      result += common2.repeat(" ", options.indent) + padStart((mark.line + i + 1).toString(), lineNoLength) + " | " + line2.str + "\n";
    }
    return result.replace(/\n$/, "");
  }
  snippet = makeSnippet;
  return snippet;
}
var type;
var hasRequiredType;
function requireType() {
  if (hasRequiredType) return type;
  hasRequiredType = 1;
  const YAMLException2 = requireException();
  const TYPE_CONSTRUCTOR_OPTIONS = [
    "kind",
    "multi",
    "resolve",
    "construct",
    "instanceOf",
    "predicate",
    "represent",
    "representName",
    "defaultStyle",
    "styleAliases"
  ];
  const YAML_NODE_KINDS = [
    "scalar",
    "sequence",
    "mapping"
  ];
  function compileStyleAliases(map2) {
    const result = {};
    if (map2 !== null) {
      Object.keys(map2).forEach(function(style) {
        map2[style].forEach(function(alias) {
          result[String(alias)] = style;
        });
      });
    }
    return result;
  }
  function Type2(tag, options) {
    options = options || {};
    Object.keys(options).forEach(function(name2) {
      if (TYPE_CONSTRUCTOR_OPTIONS.indexOf(name2) === -1) {
        throw new YAMLException2('Unknown option "' + name2 + '" is met in definition of "' + tag + '" YAML type.');
      }
    });
    this.options = options;
    this.tag = tag;
    this.kind = options["kind"] || null;
    this.resolve = options["resolve"] || function() {
      return true;
    };
    this.construct = options["construct"] || function(data) {
      return data;
    };
    this.instanceOf = options["instanceOf"] || null;
    this.predicate = options["predicate"] || null;
    this.represent = options["represent"] || null;
    this.representName = options["representName"] || null;
    this.defaultStyle = options["defaultStyle"] || null;
    this.multi = options["multi"] || false;
    this.styleAliases = compileStyleAliases(options["styleAliases"] || null);
    if (YAML_NODE_KINDS.indexOf(this.kind) === -1) {
      throw new YAMLException2('Unknown kind "' + this.kind + '" is specified for "' + tag + '" YAML type.');
    }
  }
  type = Type2;
  return type;
}
var schema;
var hasRequiredSchema;
function requireSchema() {
  if (hasRequiredSchema) return schema;
  hasRequiredSchema = 1;
  const YAMLException2 = requireException();
  const Type2 = requireType();
  function compileList(schema2, name2) {
    const result = [];
    schema2[name2].forEach(function(currentType) {
      let newIndex = result.length;
      result.forEach(function(previousType, previousIndex) {
        if (previousType.tag === currentType.tag && previousType.kind === currentType.kind && previousType.multi === currentType.multi) {
          newIndex = previousIndex;
        }
      });
      result[newIndex] = currentType;
    });
    return result;
  }
  function compileMap() {
    const result = {
      scalar: {},
      sequence: {},
      mapping: {},
      fallback: {},
      multi: {
        scalar: [],
        sequence: [],
        mapping: [],
        fallback: []
      }
    };
    function collectType(type2) {
      if (type2.multi) {
        result.multi[type2.kind].push(type2);
        result.multi["fallback"].push(type2);
      } else {
        result[type2.kind][type2.tag] = result["fallback"][type2.tag] = type2;
      }
    }
    for (let index = 0, length = arguments.length; index < length; index += 1) {
      arguments[index].forEach(collectType);
    }
    return result;
  }
  function Schema2(definition) {
    return this.extend(definition);
  }
  Schema2.prototype.extend = function extend(definition) {
    let implicit = [];
    let explicit = [];
    if (definition instanceof Type2) {
      explicit.push(definition);
    } else if (Array.isArray(definition)) {
      explicit = explicit.concat(definition);
    } else if (definition && (Array.isArray(definition.implicit) || Array.isArray(definition.explicit))) {
      if (definition.implicit) implicit = implicit.concat(definition.implicit);
      if (definition.explicit) explicit = explicit.concat(definition.explicit);
    } else {
      throw new YAMLException2("Schema.extend argument should be a Type, [ Type ], or a schema definition ({ implicit: [...], explicit: [...] })");
    }
    implicit.forEach(function(type2) {
      if (!(type2 instanceof Type2)) {
        throw new YAMLException2("Specified list of YAML types (or a single Type object) contains a non-Type object.");
      }
      if (type2.loadKind && type2.loadKind !== "scalar") {
        throw new YAMLException2("There is a non-scalar type in the implicit list of a schema. Implicit resolving of such types is not supported.");
      }
      if (type2.multi) {
        throw new YAMLException2("There is a multi type in the implicit list of a schema. Multi tags can only be listed as explicit.");
      }
    });
    explicit.forEach(function(type2) {
      if (!(type2 instanceof Type2)) {
        throw new YAMLException2("Specified list of YAML types (or a single Type object) contains a non-Type object.");
      }
    });
    const result = Object.create(Schema2.prototype);
    result.implicit = (this.implicit || []).concat(implicit);
    result.explicit = (this.explicit || []).concat(explicit);
    result.compiledImplicit = compileList(result, "implicit");
    result.compiledExplicit = compileList(result, "explicit");
    result.compiledTypeMap = compileMap(result.compiledImplicit, result.compiledExplicit);
    return result;
  };
  schema = Schema2;
  return schema;
}
var str;
var hasRequiredStr;
function requireStr() {
  if (hasRequiredStr) return str;
  hasRequiredStr = 1;
  const Type2 = requireType();
  str = new Type2("tag:yaml.org,2002:str", {
    kind: "scalar",
    construct: function(data) {
      return data !== null ? data : "";
    }
  });
  return str;
}
var seq;
var hasRequiredSeq;
function requireSeq() {
  if (hasRequiredSeq) return seq;
  hasRequiredSeq = 1;
  const Type2 = requireType();
  seq = new Type2("tag:yaml.org,2002:seq", {
    kind: "sequence",
    construct: function(data) {
      return data !== null ? data : [];
    }
  });
  return seq;
}
var map;
var hasRequiredMap;
function requireMap() {
  if (hasRequiredMap) return map;
  hasRequiredMap = 1;
  const Type2 = requireType();
  map = new Type2("tag:yaml.org,2002:map", {
    kind: "mapping",
    construct: function(data) {
      return data !== null ? data : {};
    }
  });
  return map;
}
var failsafe;
var hasRequiredFailsafe;
function requireFailsafe() {
  if (hasRequiredFailsafe) return failsafe;
  hasRequiredFailsafe = 1;
  const Schema2 = requireSchema();
  failsafe = new Schema2({
    explicit: [
      requireStr(),
      requireSeq(),
      requireMap()
    ]
  });
  return failsafe;
}
var _null;
var hasRequired_null;
function require_null() {
  if (hasRequired_null) return _null;
  hasRequired_null = 1;
  const Type2 = requireType();
  function resolveYamlNull(data) {
    if (data === null) return true;
    const max = data.length;
    return max === 1 && data === "~" || max === 4 && (data === "null" || data === "Null" || data === "NULL");
  }
  function constructYamlNull() {
    return null;
  }
  function isNull(object) {
    return object === null;
  }
  _null = new Type2("tag:yaml.org,2002:null", {
    kind: "scalar",
    resolve: resolveYamlNull,
    construct: constructYamlNull,
    predicate: isNull,
    represent: {
      canonical: function() {
        return "~";
      },
      lowercase: function() {
        return "null";
      },
      uppercase: function() {
        return "NULL";
      },
      camelcase: function() {
        return "Null";
      },
      empty: function() {
        return "";
      }
    },
    defaultStyle: "lowercase"
  });
  return _null;
}
var bool;
var hasRequiredBool;
function requireBool() {
  if (hasRequiredBool) return bool;
  hasRequiredBool = 1;
  const Type2 = requireType();
  function resolveYamlBoolean(data) {
    if (data === null) return false;
    const max = data.length;
    return max === 4 && (data === "true" || data === "True" || data === "TRUE") || max === 5 && (data === "false" || data === "False" || data === "FALSE");
  }
  function constructYamlBoolean(data) {
    return data === "true" || data === "True" || data === "TRUE";
  }
  function isBoolean(object) {
    return Object.prototype.toString.call(object) === "[object Boolean]";
  }
  bool = new Type2("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: resolveYamlBoolean,
    construct: constructYamlBoolean,
    predicate: isBoolean,
    represent: {
      lowercase: function(object) {
        return object ? "true" : "false";
      },
      uppercase: function(object) {
        return object ? "TRUE" : "FALSE";
      },
      camelcase: function(object) {
        return object ? "True" : "False";
      }
    },
    defaultStyle: "lowercase"
  });
  return bool;
}
var int;
var hasRequiredInt;
function requireInt() {
  if (hasRequiredInt) return int;
  hasRequiredInt = 1;
  const common2 = requireCommon();
  const Type2 = requireType();
  function isHexCode(c) {
    return c >= 48 && c <= 57 || c >= 65 && c <= 70 || c >= 97 && c <= 102;
  }
  function isOctCode(c) {
    return c >= 48 && c <= 55;
  }
  function isDecCode(c) {
    return c >= 48 && c <= 57;
  }
  function resolveYamlInteger(data) {
    if (data === null) return false;
    const max = data.length;
    let index = 0;
    let hasDigits = false;
    if (!max) return false;
    let ch = data[index];
    if (ch === "-" || ch === "+") {
      ch = data[++index];
    }
    if (ch === "0") {
      if (index + 1 === max) return true;
      ch = data[++index];
      if (ch === "b") {
        index++;
        for (; index < max; index++) {
          ch = data[index];
          if (ch !== "0" && ch !== "1") return false;
          hasDigits = true;
        }
        return hasDigits && isFinite(parseYamlInteger(data));
      }
      if (ch === "x") {
        index++;
        for (; index < max; index++) {
          if (!isHexCode(data.charCodeAt(index))) return false;
          hasDigits = true;
        }
        return hasDigits && isFinite(parseYamlInteger(data));
      }
      if (ch === "o") {
        index++;
        for (; index < max; index++) {
          if (!isOctCode(data.charCodeAt(index))) return false;
          hasDigits = true;
        }
        return hasDigits && isFinite(parseYamlInteger(data));
      }
    }
    for (; index < max; index++) {
      if (!isDecCode(data.charCodeAt(index))) {
        return false;
      }
      hasDigits = true;
    }
    if (!hasDigits) return false;
    return isFinite(parseYamlInteger(data));
  }
  function parseYamlInteger(data) {
    let value = data;
    let sign = 1;
    let ch = value[0];
    if (ch === "-" || ch === "+") {
      if (ch === "-") sign = -1;
      value = value.slice(1);
      ch = value[0];
    }
    if (value === "0") return 0;
    if (ch === "0") {
      if (value[1] === "b") return sign * parseInt(value.slice(2), 2);
      if (value[1] === "x") return sign * parseInt(value.slice(2), 16);
      if (value[1] === "o") return sign * parseInt(value.slice(2), 8);
    }
    return sign * parseInt(value, 10);
  }
  function constructYamlInteger(data) {
    return parseYamlInteger(data);
  }
  function isInteger(object) {
    return Object.prototype.toString.call(object) === "[object Number]" && (object % 1 === 0 && !common2.isNegativeZero(object));
  }
  int = new Type2("tag:yaml.org,2002:int", {
    kind: "scalar",
    resolve: resolveYamlInteger,
    construct: constructYamlInteger,
    predicate: isInteger,
    represent: {
      binary: function(obj) {
        return obj >= 0 ? "0b" + obj.toString(2) : "-0b" + obj.toString(2).slice(1);
      },
      octal: function(obj) {
        return obj >= 0 ? "0o" + obj.toString(8) : "-0o" + obj.toString(8).slice(1);
      },
      decimal: function(obj) {
        return obj.toString(10);
      },
      hexadecimal: function(obj) {
        return obj >= 0 ? "0x" + obj.toString(16).toUpperCase() : "-0x" + obj.toString(16).toUpperCase().slice(1);
      }
    },
    defaultStyle: "decimal",
    styleAliases: {
      binary: [2, "bin"],
      octal: [8, "oct"],
      decimal: [10, "dec"],
      hexadecimal: [16, "hex"]
    }
  });
  return int;
}
var float;
var hasRequiredFloat;
function requireFloat() {
  if (hasRequiredFloat) return float;
  hasRequiredFloat = 1;
  const common2 = requireCommon();
  const Type2 = requireType();
  const YAML_FLOAT_PATTERN = new RegExp(
    // 2.5e4, 2.5 and integers
    "^(?:[-+]?(?:[0-9]+)(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"
  );
  const YAML_FLOAT_SPECIAL_PATTERN = new RegExp(
    "^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"
  );
  function resolveYamlFloat(data) {
    if (data === null) return false;
    if (!YAML_FLOAT_PATTERN.test(data)) {
      return false;
    }
    if (isFinite(parseFloat(data, 10))) {
      return true;
    }
    return YAML_FLOAT_SPECIAL_PATTERN.test(data);
  }
  function constructYamlFloat(data) {
    let value = data.toLowerCase();
    const sign = value[0] === "-" ? -1 : 1;
    if ("+-".indexOf(value[0]) >= 0) {
      value = value.slice(1);
    }
    if (value === ".inf") {
      return sign === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
    } else if (value === ".nan") {
      return NaN;
    }
    return sign * parseFloat(value, 10);
  }
  const SCIENTIFIC_WITHOUT_DOT = /^[-+]?[0-9]+e/;
  function representYamlFloat(object, style) {
    if (isNaN(object)) {
      switch (style) {
        case "lowercase":
          return ".nan";
        case "uppercase":
          return ".NAN";
        case "camelcase":
          return ".NaN";
      }
    } else if (Number.POSITIVE_INFINITY === object) {
      switch (style) {
        case "lowercase":
          return ".inf";
        case "uppercase":
          return ".INF";
        case "camelcase":
          return ".Inf";
      }
    } else if (Number.NEGATIVE_INFINITY === object) {
      switch (style) {
        case "lowercase":
          return "-.inf";
        case "uppercase":
          return "-.INF";
        case "camelcase":
          return "-.Inf";
      }
    } else if (common2.isNegativeZero(object)) {
      return "-0.0";
    }
    const res = object.toString(10);
    return SCIENTIFIC_WITHOUT_DOT.test(res) ? res.replace("e", ".e") : res;
  }
  function isFloat(object) {
    return Object.prototype.toString.call(object) === "[object Number]" && (object % 1 !== 0 || common2.isNegativeZero(object));
  }
  float = new Type2("tag:yaml.org,2002:float", {
    kind: "scalar",
    resolve: resolveYamlFloat,
    construct: constructYamlFloat,
    predicate: isFloat,
    represent: representYamlFloat,
    defaultStyle: "lowercase"
  });
  return float;
}
var json;
var hasRequiredJson;
function requireJson() {
  if (hasRequiredJson) return json;
  hasRequiredJson = 1;
  json = requireFailsafe().extend({
    implicit: [
      require_null(),
      requireBool(),
      requireInt(),
      requireFloat()
    ]
  });
  return json;
}
var core;
var hasRequiredCore;
function requireCore() {
  if (hasRequiredCore) return core;
  hasRequiredCore = 1;
  core = requireJson();
  return core;
}
var timestamp;
var hasRequiredTimestamp;
function requireTimestamp() {
  if (hasRequiredTimestamp) return timestamp;
  hasRequiredTimestamp = 1;
  const Type2 = requireType();
  const YAML_DATE_REGEXP = new RegExp(
    "^([0-9][0-9][0-9][0-9])-([0-9][0-9])-([0-9][0-9])$"
  );
  const YAML_TIMESTAMP_REGEXP = new RegExp(
    "^([0-9][0-9][0-9][0-9])-([0-9][0-9]?)-([0-9][0-9]?)(?:[Tt]|[ \\t]+)([0-9][0-9]?):([0-9][0-9]):([0-9][0-9])(?:\\.([0-9]*))?(?:[ \\t]*(Z|([-+])([0-9][0-9]?)(?::([0-9][0-9]))?))?$"
  );
  function resolveYamlTimestamp(data) {
    if (data === null) return false;
    if (YAML_DATE_REGEXP.exec(data) !== null) return true;
    if (YAML_TIMESTAMP_REGEXP.exec(data) !== null) return true;
    return false;
  }
  function constructYamlTimestamp(data) {
    let fraction = 0;
    let delta = null;
    let match = YAML_DATE_REGEXP.exec(data);
    if (match === null) match = YAML_TIMESTAMP_REGEXP.exec(data);
    if (match === null) throw new Error("Date resolve error");
    const year = +match[1];
    const month = +match[2] - 1;
    const day = +match[3];
    if (!match[4]) {
      return new Date(Date.UTC(year, month, day));
    }
    const hour = +match[4];
    const minute = +match[5];
    const second = +match[6];
    if (match[7]) {
      fraction = match[7].slice(0, 3);
      while (fraction.length < 3) {
        fraction += "0";
      }
      fraction = +fraction;
    }
    if (match[9]) {
      const tzHour = +match[10];
      const tzMinute = +(match[11] || 0);
      delta = (tzHour * 60 + tzMinute) * 6e4;
      if (match[9] === "-") delta = -delta;
    }
    const date = new Date(Date.UTC(year, month, day, hour, minute, second, fraction));
    if (delta) date.setTime(date.getTime() - delta);
    return date;
  }
  function representYamlTimestamp(object) {
    return object.toISOString();
  }
  timestamp = new Type2("tag:yaml.org,2002:timestamp", {
    kind: "scalar",
    resolve: resolveYamlTimestamp,
    construct: constructYamlTimestamp,
    instanceOf: Date,
    represent: representYamlTimestamp
  });
  return timestamp;
}
var merge;
var hasRequiredMerge;
function requireMerge() {
  if (hasRequiredMerge) return merge;
  hasRequiredMerge = 1;
  const Type2 = requireType();
  function resolveYamlMerge(data) {
    return data === "<<" || data === null;
  }
  merge = new Type2("tag:yaml.org,2002:merge", {
    kind: "scalar",
    resolve: resolveYamlMerge
  });
  return merge;
}
var binary;
var hasRequiredBinary;
function requireBinary() {
  if (hasRequiredBinary) return binary;
  hasRequiredBinary = 1;
  const Type2 = requireType();
  const BASE64_MAP = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=\n\r";
  function resolveYamlBinary(data) {
    if (data === null) return false;
    let bitlen = 0;
    const max = data.length;
    const map2 = BASE64_MAP;
    for (let idx = 0; idx < max; idx++) {
      const code = map2.indexOf(data.charAt(idx));
      if (code > 64) continue;
      if (code < 0) return false;
      bitlen += 6;
    }
    return bitlen % 8 === 0;
  }
  function constructYamlBinary(data) {
    const input = data.replace(/[\r\n=]/g, "");
    const max = input.length;
    const map2 = BASE64_MAP;
    let bits = 0;
    const result = [];
    for (let idx = 0; idx < max; idx++) {
      if (idx % 4 === 0 && idx) {
        result.push(bits >> 16 & 255);
        result.push(bits >> 8 & 255);
        result.push(bits & 255);
      }
      bits = bits << 6 | map2.indexOf(input.charAt(idx));
    }
    const tailbits = max % 4 * 6;
    if (tailbits === 0) {
      result.push(bits >> 16 & 255);
      result.push(bits >> 8 & 255);
      result.push(bits & 255);
    } else if (tailbits === 18) {
      result.push(bits >> 10 & 255);
      result.push(bits >> 2 & 255);
    } else if (tailbits === 12) {
      result.push(bits >> 4 & 255);
    }
    return new Uint8Array(result);
  }
  function representYamlBinary(object) {
    let result = "";
    let bits = 0;
    const max = object.length;
    const map2 = BASE64_MAP;
    for (let idx = 0; idx < max; idx++) {
      if (idx % 3 === 0 && idx) {
        result += map2[bits >> 18 & 63];
        result += map2[bits >> 12 & 63];
        result += map2[bits >> 6 & 63];
        result += map2[bits & 63];
      }
      bits = (bits << 8) + object[idx];
    }
    const tail2 = max % 3;
    if (tail2 === 0) {
      result += map2[bits >> 18 & 63];
      result += map2[bits >> 12 & 63];
      result += map2[bits >> 6 & 63];
      result += map2[bits & 63];
    } else if (tail2 === 2) {
      result += map2[bits >> 10 & 63];
      result += map2[bits >> 4 & 63];
      result += map2[bits << 2 & 63];
      result += map2[64];
    } else if (tail2 === 1) {
      result += map2[bits >> 2 & 63];
      result += map2[bits << 4 & 63];
      result += map2[64];
      result += map2[64];
    }
    return result;
  }
  function isBinary(obj) {
    return Object.prototype.toString.call(obj) === "[object Uint8Array]";
  }
  binary = new Type2("tag:yaml.org,2002:binary", {
    kind: "scalar",
    resolve: resolveYamlBinary,
    construct: constructYamlBinary,
    predicate: isBinary,
    represent: representYamlBinary
  });
  return binary;
}
var omap;
var hasRequiredOmap;
function requireOmap() {
  if (hasRequiredOmap) return omap;
  hasRequiredOmap = 1;
  const Type2 = requireType();
  const _hasOwnProperty = Object.prototype.hasOwnProperty;
  const _toString = Object.prototype.toString;
  function resolveYamlOmap(data) {
    if (data === null) return true;
    const objectKeys = {};
    const object = data;
    for (let index = 0, length = object.length; index < length; index += 1) {
      const pair = object[index];
      let pairHasKey = false;
      if (_toString.call(pair) !== "[object Object]") return false;
      let pairKey;
      for (pairKey in pair) {
        if (_hasOwnProperty.call(pair, pairKey)) {
          if (!pairHasKey) pairHasKey = true;
          else return false;
        }
      }
      if (!pairHasKey) return false;
      if (_hasOwnProperty.call(objectKeys, pairKey)) return false;
      Object.defineProperty(objectKeys, pairKey, { value: true });
    }
    return true;
  }
  function constructYamlOmap(data) {
    return data !== null ? data : [];
  }
  omap = new Type2("tag:yaml.org,2002:omap", {
    kind: "sequence",
    resolve: resolveYamlOmap,
    construct: constructYamlOmap
  });
  return omap;
}
var pairs;
var hasRequiredPairs;
function requirePairs() {
  if (hasRequiredPairs) return pairs;
  hasRequiredPairs = 1;
  const Type2 = requireType();
  const _toString = Object.prototype.toString;
  function resolveYamlPairs(data) {
    if (data === null) return true;
    const object = data;
    const result = new Array(object.length);
    for (let index = 0, length = object.length; index < length; index += 1) {
      const pair = object[index];
      if (_toString.call(pair) !== "[object Object]") return false;
      const keys = Object.keys(pair);
      if (keys.length !== 1) return false;
      result[index] = [keys[0], pair[keys[0]]];
    }
    return true;
  }
  function constructYamlPairs(data) {
    if (data === null) return [];
    const object = data;
    const result = new Array(object.length);
    for (let index = 0, length = object.length; index < length; index += 1) {
      const pair = object[index];
      const keys = Object.keys(pair);
      result[index] = [keys[0], pair[keys[0]]];
    }
    return result;
  }
  pairs = new Type2("tag:yaml.org,2002:pairs", {
    kind: "sequence",
    resolve: resolveYamlPairs,
    construct: constructYamlPairs
  });
  return pairs;
}
var set;
var hasRequiredSet;
function requireSet() {
  if (hasRequiredSet) return set;
  hasRequiredSet = 1;
  const Type2 = requireType();
  const _hasOwnProperty = Object.prototype.hasOwnProperty;
  function resolveYamlSet(data) {
    if (data === null) return true;
    const object = data;
    for (const key in object) {
      if (_hasOwnProperty.call(object, key)) {
        if (object[key] !== null) return false;
      }
    }
    return true;
  }
  function constructYamlSet(data) {
    return data !== null ? data : {};
  }
  set = new Type2("tag:yaml.org,2002:set", {
    kind: "mapping",
    resolve: resolveYamlSet,
    construct: constructYamlSet
  });
  return set;
}
var _default;
var hasRequired_default;
function require_default() {
  if (hasRequired_default) return _default;
  hasRequired_default = 1;
  _default = requireCore().extend({
    implicit: [
      requireTimestamp(),
      requireMerge()
    ],
    explicit: [
      requireBinary(),
      requireOmap(),
      requirePairs(),
      requireSet()
    ]
  });
  return _default;
}
var hasRequiredLoader;
function requireLoader() {
  if (hasRequiredLoader) return loader;
  hasRequiredLoader = 1;
  const common2 = requireCommon();
  const YAMLException2 = requireException();
  const makeSnippet = requireSnippet();
  const DEFAULT_SCHEMA2 = require_default();
  const _hasOwnProperty = Object.prototype.hasOwnProperty;
  const CONTEXT_FLOW_IN = 1;
  const CONTEXT_FLOW_OUT = 2;
  const CONTEXT_BLOCK_IN = 3;
  const CONTEXT_BLOCK_OUT = 4;
  const CHOMPING_CLIP = 1;
  const CHOMPING_STRIP = 2;
  const CHOMPING_KEEP = 3;
  const MAX_SEQ_KEY_ITEMS = 20;
  const MAX_SEQ_KEY_LENGTH = 256;
  const PATTERN_NON_PRINTABLE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x84\x86-\x9F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/;
  const PATTERN_NON_ASCII_LINE_BREAKS = /[\x85\u2028\u2029]/;
  const PATTERN_FLOW_INDICATORS = /[,\[\]{}]/;
  const PATTERN_TAG_HANDLE = /^(?:!|!!|![0-9A-Za-z-]+!)$/;
  const PATTERN_TAG_URI = /^(?:!|[^,\[\]{}])(?:%[0-9a-f]{2}|[0-9a-z\-#;/?:@&=+$,_.!~*'()\[\]])*$/i;
  function _class(obj) {
    return Object.prototype.toString.call(obj);
  }
  function isEol(c) {
    return c === 10 || c === 13;
  }
  function isWhiteSpace(c) {
    return c === 9 || c === 32;
  }
  function isWsOrEol(c) {
    return c === 9 || c === 32 || c === 10 || c === 13;
  }
  function isFlowIndicator(c) {
    return c === 44 || c === 91 || c === 93 || c === 123 || c === 125;
  }
  function fromHexCode(c) {
    if (c >= 48 && c <= 57) {
      return c - 48;
    }
    const lc = c | 32;
    if (lc >= 97 && lc <= 102) {
      return lc - 97 + 10;
    }
    return -1;
  }
  function escapedHexLen(c) {
    if (c === 120) {
      return 2;
    }
    if (c === 117) {
      return 4;
    }
    if (c === 85) {
      return 8;
    }
    return 0;
  }
  function fromDecimalCode(c) {
    if (c >= 48 && c <= 57) {
      return c - 48;
    }
    return -1;
  }
  function simpleEscapeSequence(c) {
    switch (c) {
      case 48:
        return "\0";
      case 97:
        return "\x07";
      case 98:
        return "\b";
      case 116:
        return "	";
      case 9:
        return "	";
      case 110:
        return "\n";
      case 118:
        return "\v";
      case 102:
        return "\f";
      case 114:
        return "\r";
      case 101:
        return "\x1B";
      case 32:
        return " ";
      case 34:
        return '"';
      case 47:
        return "/";
      case 92:
        return "\\";
      case 78:
        return "\x85";
      case 95:
        return "\xA0";
      case 76:
        return "\u2028";
      case 80:
        return "\u2029";
      default:
        return "";
    }
  }
  function charFromCodepoint(c) {
    if (c <= 65535) {
      return String.fromCharCode(c);
    }
    return String.fromCharCode(
      (c - 65536 >> 10) + 55296,
      (c - 65536 & 1023) + 56320
    );
  }
  function setProperty(object, key, value) {
    if (key === "__proto__") {
      Object.defineProperty(object, key, {
        configurable: true,
        enumerable: true,
        writable: true,
        value
      });
    } else {
      object[key] = value;
    }
  }
  const simpleEscapeCheck = new Array(256);
  const simpleEscapeMap = new Array(256);
  for (let i = 0; i < 256; i++) {
    simpleEscapeCheck[i] = simpleEscapeSequence(i) ? 1 : 0;
    simpleEscapeMap[i] = simpleEscapeSequence(i);
  }
  function State(input, options) {
    this.input = input;
    this.filename = options["filename"] || null;
    this.schema = options["schema"] || DEFAULT_SCHEMA2;
    this.onWarning = options["onWarning"] || null;
    this.legacy = options["legacy"] || false;
    this.json = options["json"] || false;
    this.listener = options["listener"] || null;
    this.maxDepth = typeof options["maxDepth"] === "number" ? options["maxDepth"] : 100;
    this.maxTotalMergeKeys = typeof options["maxTotalMergeKeys"] === "number" ? options["maxTotalMergeKeys"] : 1e4;
    this.implicitTypes = this.schema.compiledImplicit;
    this.typeMap = this.schema.compiledTypeMap;
    this.length = input.length;
    this.position = 0;
    this.line = 0;
    this.lineStart = 0;
    this.lineIndent = 0;
    this.depth = 0;
    this.totalMergeKeys = 0;
    this.firstTabInLine = -1;
    this.documents = [];
    this.anchorMapTransactions = [];
  }
  function generateError(state, message) {
    const mark = {
      name: state.filename,
      buffer: state.input.slice(0, -1),
      // omit trailing \0
      position: state.position,
      line: state.line,
      column: state.position - state.lineStart
    };
    mark.snippet = makeSnippet(mark);
    return new YAMLException2(message, mark);
  }
  function throwError(state, message) {
    throw generateError(state, message);
  }
  function throwWarning(state, message) {
    if (state.onWarning) {
      state.onWarning.call(null, generateError(state, message));
    }
  }
  function storeAnchor(state, name2, value) {
    const transactions = state.anchorMapTransactions;
    if (transactions.length !== 0) {
      const transaction = transactions[transactions.length - 1];
      if (!_hasOwnProperty.call(transaction, name2)) {
        transaction[name2] = {
          existed: _hasOwnProperty.call(state.anchorMap, name2),
          value: state.anchorMap[name2]
        };
      }
    }
    state.anchorMap[name2] = value;
  }
  function beginAnchorTransaction(state) {
    state.anchorMapTransactions.push(/* @__PURE__ */ Object.create(null));
  }
  function commitAnchorTransaction(state) {
    const transaction = state.anchorMapTransactions.pop();
    const transactions = state.anchorMapTransactions;
    if (transactions.length === 0) return;
    const parent = transactions[transactions.length - 1];
    const names = Object.keys(transaction);
    for (let index = 0, length = names.length; index < length; index += 1) {
      const name2 = names[index];
      if (!_hasOwnProperty.call(parent, name2)) {
        parent[name2] = transaction[name2];
      }
    }
  }
  function rollbackAnchorTransaction(state) {
    const transaction = state.anchorMapTransactions.pop();
    const names = Object.keys(transaction);
    for (let index = names.length - 1; index >= 0; index -= 1) {
      const entry = transaction[names[index]];
      if (entry.existed) {
        state.anchorMap[names[index]] = entry.value;
      } else {
        delete state.anchorMap[names[index]];
      }
    }
  }
  function snapshotState(state) {
    return {
      position: state.position,
      line: state.line,
      lineStart: state.lineStart,
      lineIndent: state.lineIndent,
      firstTabInLine: state.firstTabInLine,
      tag: state.tag,
      anchor: state.anchor,
      kind: state.kind,
      result: state.result
    };
  }
  function restoreState(state, snapshot) {
    state.position = snapshot.position;
    state.line = snapshot.line;
    state.lineStart = snapshot.lineStart;
    state.lineIndent = snapshot.lineIndent;
    state.firstTabInLine = snapshot.firstTabInLine;
    state.tag = snapshot.tag;
    state.anchor = snapshot.anchor;
    state.kind = snapshot.kind;
    state.result = snapshot.result;
  }
  const directiveHandlers = {
    YAML: function handleYamlDirective(state, name2, args) {
      if (state.version !== null) {
        throwError(state, "duplication of %YAML directive");
      }
      if (args.length !== 1) {
        throwError(state, "YAML directive accepts exactly one argument");
      }
      const match = /^([0-9]+)\.([0-9]+)$/.exec(args[0]);
      if (match === null) {
        throwError(state, "ill-formed argument of the YAML directive");
      }
      const major = parseInt(match[1], 10);
      const minor = parseInt(match[2], 10);
      if (major !== 1) {
        throwError(state, "unacceptable YAML version of the document");
      }
      state.version = args[0];
      state.checkLineBreaks = minor < 2;
      if (minor !== 1 && minor !== 2) {
        throwWarning(state, "unsupported YAML version of the document");
      }
    },
    TAG: function handleTagDirective(state, name2, args) {
      let prefix;
      if (args.length !== 2) {
        throwError(state, "TAG directive accepts exactly two arguments");
      }
      const handle = args[0];
      prefix = args[1];
      if (!PATTERN_TAG_HANDLE.test(handle)) {
        throwError(state, "ill-formed tag handle (first argument) of the TAG directive");
      }
      if (_hasOwnProperty.call(state.tagMap, handle)) {
        throwError(state, 'there is a previously declared suffix for "' + handle + '" tag handle');
      }
      if (!PATTERN_TAG_URI.test(prefix)) {
        throwError(state, "ill-formed tag prefix (second argument) of the TAG directive");
      }
      try {
        prefix = decodeURIComponent(prefix);
      } catch (err) {
        throwError(state, "tag prefix is malformed: " + prefix);
      }
      state.tagMap[handle] = prefix;
    }
  };
  function captureSegment(state, start, end, checkJson) {
    if (start < end) {
      const _result = state.input.slice(start, end);
      if (checkJson) {
        for (let _position = 0, _length = _result.length; _position < _length; _position += 1) {
          const _character = _result.charCodeAt(_position);
          if (!(_character === 9 || _character >= 32 && _character <= 1114111)) {
            throwError(state, "expected valid JSON character");
          }
        }
      } else if (PATTERN_NON_PRINTABLE.test(_result)) {
        throwError(state, "the stream contains non-printable characters");
      }
      state.result += _result;
    }
  }
  function chargeMergeWork(state) {
    state.totalMergeKeys++;
    if (state.maxTotalMergeKeys !== -1 && state.totalMergeKeys > state.maxTotalMergeKeys) {
      throwError(state, "merge keys exceeded maxTotalMergeKeys (" + state.maxTotalMergeKeys + ")");
    }
  }
  function mergeMappings(state, destination, source, overridableKeys) {
    if (!common2.isObject(source)) {
      throwError(state, "cannot merge mappings; the provided source object is unacceptable");
    }
    chargeMergeWork(state);
    const sourceKeys = Object.keys(source);
    for (let index = 0, quantity = sourceKeys.length; index < quantity; index += 1) {
      const key = sourceKeys[index];
      chargeMergeWork(state);
      if (!_hasOwnProperty.call(destination, key)) {
        setProperty(destination, key, source[key]);
        overridableKeys[key] = true;
      }
    }
  }
  function normalizeKey(key) {
    if (Array.isArray(key)) {
      let result = "";
      for (let index = 0; index < key.length; index++) {
        if (index === MAX_SEQ_KEY_ITEMS || result.length === MAX_SEQ_KEY_LENGTH) return result + "...";
        let item = key[index];
        if (Array.isArray(item)) return null;
        if (index > 0) result += ",";
        const remaining = MAX_SEQ_KEY_LENGTH - result.length;
        if (item === null || item === void 0) {
          item = "";
        } else if (typeof item === "object") {
          const cls = _class(item);
          if (cls === "[object Object]") item = "[object Object]";
          else if (cls === "[object Uint8Array]") item = "[Binary]";
        }
        const part = String(item);
        if (part.length > remaining) return result + part.slice(0, remaining) + "...";
        result += part;
      }
      return result;
    }
    if (typeof key === "object" && key !== null) {
      const cls = _class(key);
      if (cls === "[object Object]") return "[object Object]";
      if (cls === "[object Uint8Array]") return null;
    }
    return String(key);
  }
  function storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, startLine, startLineStart, startPos) {
    const normalizedKey = normalizeKey(keyNode);
    if (normalizedKey === null) {
      throwError(state, Array.isArray(keyNode) ? "nested arrays are not supported inside keys" : "binary keys are not supported");
    }
    keyNode = normalizedKey;
    if (_result === null) {
      _result = {};
    }
    if (keyTag === "tag:yaml.org,2002:merge") {
      if (Array.isArray(valueNode)) {
        if (valueNode.length > 100) {
          throwError(state, "abnormal merge sequence size");
        }
        for (let index = 0, quantity = valueNode.length; index < quantity; index += 1) {
          mergeMappings(state, _result, valueNode[index], overridableKeys);
        }
      } else {
        mergeMappings(state, _result, valueNode, overridableKeys);
      }
    } else {
      if (!state.json && !_hasOwnProperty.call(overridableKeys, keyNode) && _hasOwnProperty.call(_result, keyNode)) {
        state.line = startLine || state.line;
        state.lineStart = startLineStart || state.lineStart;
        state.position = startPos || state.position;
        throwError(state, "duplicated mapping key");
      }
      setProperty(_result, keyNode, valueNode);
      delete overridableKeys[keyNode];
    }
    return _result;
  }
  function readLineBreak(state) {
    const ch = state.input.charCodeAt(state.position);
    if (ch === 10) {
      state.position++;
    } else if (ch === 13) {
      state.position++;
      if (state.input.charCodeAt(state.position) === 10) {
        state.position++;
      }
    } else {
      throwError(state, "a line break is expected");
    }
    state.line += 1;
    state.lineStart = state.position;
    state.firstTabInLine = -1;
  }
  function skipSeparationSpace(state, allowComments, checkIndent) {
    let lineBreaks = 0;
    let ch = state.input.charCodeAt(state.position);
    while (ch !== 0) {
      while (isWhiteSpace(ch)) {
        if (ch === 9 && state.firstTabInLine === -1) {
          state.firstTabInLine = state.position;
        }
        ch = state.input.charCodeAt(++state.position);
      }
      if (allowComments && ch === 35) {
        do {
          ch = state.input.charCodeAt(++state.position);
        } while (ch !== 10 && ch !== 13 && ch !== 0);
      }
      if (isEol(ch)) {
        readLineBreak(state);
        ch = state.input.charCodeAt(state.position);
        lineBreaks++;
        state.lineIndent = 0;
        while (ch === 32) {
          state.lineIndent++;
          ch = state.input.charCodeAt(++state.position);
        }
      } else {
        break;
      }
    }
    if (checkIndent !== -1 && lineBreaks !== 0 && state.lineIndent < checkIndent) {
      throwWarning(state, "deficient indentation");
    }
    return lineBreaks;
  }
  function testDocumentSeparator(state) {
    let _position = state.position;
    let ch = state.input.charCodeAt(_position);
    if ((ch === 45 || ch === 46) && ch === state.input.charCodeAt(_position + 1) && ch === state.input.charCodeAt(_position + 2)) {
      _position += 3;
      ch = state.input.charCodeAt(_position);
      if (ch === 0 || isWsOrEol(ch)) {
        return true;
      }
    }
    return false;
  }
  function writeFoldedLines(state, count) {
    if (count === 1) {
      state.result += " ";
    } else if (count > 1) {
      state.result += common2.repeat("\n", count - 1);
    }
  }
  function readPlainScalar(state, nodeIndent, withinFlowCollection) {
    let captureStart;
    let captureEnd;
    let hasPendingContent;
    let _line;
    let _lineStart;
    let _lineIndent;
    const _kind = state.kind;
    const _result = state.result;
    let ch = state.input.charCodeAt(state.position);
    if (isWsOrEol(ch) || isFlowIndicator(ch) || ch === 35 || ch === 38 || ch === 42 || ch === 33 || ch === 124 || ch === 62 || ch === 39 || ch === 34 || ch === 37 || ch === 64 || ch === 96) {
      return false;
    }
    if (ch === 63 || ch === 45) {
      const following = state.input.charCodeAt(state.position + 1);
      if (isWsOrEol(following) || withinFlowCollection && isFlowIndicator(following)) {
        return false;
      }
    }
    state.kind = "scalar";
    state.result = "";
    captureStart = captureEnd = state.position;
    hasPendingContent = false;
    while (ch !== 0) {
      if (ch === 58) {
        const following = state.input.charCodeAt(state.position + 1);
        if (isWsOrEol(following) || withinFlowCollection && isFlowIndicator(following)) {
          break;
        }
      } else if (ch === 35) {
        const preceding = state.input.charCodeAt(state.position - 1);
        if (isWsOrEol(preceding)) {
          break;
        }
      } else if (state.position === state.lineStart && testDocumentSeparator(state) || withinFlowCollection && isFlowIndicator(ch)) {
        break;
      } else if (isEol(ch)) {
        _line = state.line;
        _lineStart = state.lineStart;
        _lineIndent = state.lineIndent;
        skipSeparationSpace(state, false, -1);
        if (state.lineIndent >= nodeIndent) {
          hasPendingContent = true;
          ch = state.input.charCodeAt(state.position);
          continue;
        } else {
          state.position = captureEnd;
          state.line = _line;
          state.lineStart = _lineStart;
          state.lineIndent = _lineIndent;
          break;
        }
      }
      if (hasPendingContent) {
        captureSegment(state, captureStart, captureEnd, false);
        writeFoldedLines(state, state.line - _line);
        captureStart = captureEnd = state.position;
        hasPendingContent = false;
      }
      if (!isWhiteSpace(ch)) {
        captureEnd = state.position + 1;
      }
      ch = state.input.charCodeAt(++state.position);
    }
    captureSegment(state, captureStart, captureEnd, false);
    if (state.result) {
      return true;
    }
    state.kind = _kind;
    state.result = _result;
    return false;
  }
  function readSingleQuotedScalar(state, nodeIndent) {
    let captureStart;
    let captureEnd;
    let ch = state.input.charCodeAt(state.position);
    if (ch !== 39) {
      return false;
    }
    state.kind = "scalar";
    state.result = "";
    state.position++;
    captureStart = captureEnd = state.position;
    while ((ch = state.input.charCodeAt(state.position)) !== 0) {
      if (ch === 39) {
        captureSegment(state, captureStart, state.position, true);
        ch = state.input.charCodeAt(++state.position);
        if (ch === 39) {
          captureStart = state.position;
          state.position++;
          captureEnd = state.position;
        } else {
          return true;
        }
      } else if (isEol(ch)) {
        captureSegment(state, captureStart, captureEnd, true);
        writeFoldedLines(state, skipSeparationSpace(state, false, nodeIndent));
        captureStart = captureEnd = state.position;
      } else if (state.position === state.lineStart && testDocumentSeparator(state)) {
        throwError(state, "unexpected end of the document within a single quoted scalar");
      } else {
        state.position++;
        if (!isWhiteSpace(ch)) {
          captureEnd = state.position;
        }
      }
    }
    throwError(state, "unexpected end of the stream within a single quoted scalar");
  }
  function readDoubleQuotedScalar(state, nodeIndent) {
    let captureStart;
    let captureEnd;
    let tmp;
    let ch = state.input.charCodeAt(state.position);
    if (ch !== 34) {
      return false;
    }
    state.kind = "scalar";
    state.result = "";
    state.position++;
    captureStart = captureEnd = state.position;
    while ((ch = state.input.charCodeAt(state.position)) !== 0) {
      if (ch === 34) {
        captureSegment(state, captureStart, state.position, true);
        state.position++;
        return true;
      } else if (ch === 92) {
        captureSegment(state, captureStart, state.position, true);
        ch = state.input.charCodeAt(++state.position);
        if (isEol(ch)) {
          skipSeparationSpace(state, false, nodeIndent);
        } else if (ch < 256 && simpleEscapeCheck[ch]) {
          state.result += simpleEscapeMap[ch];
          state.position++;
        } else if ((tmp = escapedHexLen(ch)) > 0) {
          let hexLength = tmp;
          let hexResult = 0;
          for (; hexLength > 0; hexLength--) {
            ch = state.input.charCodeAt(++state.position);
            if ((tmp = fromHexCode(ch)) >= 0) {
              hexResult = (hexResult << 4) + tmp;
            } else {
              throwError(state, "expected hexadecimal character");
            }
          }
          state.result += charFromCodepoint(hexResult);
          state.position++;
        } else {
          throwError(state, "unknown escape sequence");
        }
        captureStart = captureEnd = state.position;
      } else if (isEol(ch)) {
        captureSegment(state, captureStart, captureEnd, true);
        writeFoldedLines(state, skipSeparationSpace(state, false, nodeIndent));
        captureStart = captureEnd = state.position;
      } else if (state.position === state.lineStart && testDocumentSeparator(state)) {
        throwError(state, "unexpected end of the document within a double quoted scalar");
      } else {
        state.position++;
        if (!isWhiteSpace(ch)) {
          captureEnd = state.position;
        }
      }
    }
    throwError(state, "unexpected end of the stream within a double quoted scalar");
  }
  function readFlowCollection(state, nodeIndent) {
    let readNext = true;
    let _line;
    let _lineStart;
    let _pos;
    const _tag = state.tag;
    let _result;
    const _anchor = state.anchor;
    let terminator;
    let isPair;
    let isExplicitPair;
    let isMapping;
    const overridableKeys = /* @__PURE__ */ Object.create(null);
    let keyNode;
    let keyTag;
    let valueNode;
    let ch = state.input.charCodeAt(state.position);
    if (ch === 91) {
      terminator = 93;
      isMapping = false;
      _result = [];
    } else if (ch === 123) {
      terminator = 125;
      isMapping = true;
      _result = {};
    } else {
      return false;
    }
    if (state.anchor !== null) {
      storeAnchor(state, state.anchor, _result);
    }
    ch = state.input.charCodeAt(++state.position);
    while (ch !== 0) {
      skipSeparationSpace(state, true, nodeIndent);
      ch = state.input.charCodeAt(state.position);
      if (ch === terminator) {
        state.position++;
        state.tag = _tag;
        state.anchor = _anchor;
        state.kind = isMapping ? "mapping" : "sequence";
        state.result = _result;
        return true;
      } else if (!readNext) {
        throwError(state, "missed comma between flow collection entries");
      } else if (ch === 44) {
        throwError(state, "expected the node content, but found ','");
      }
      keyTag = keyNode = valueNode = null;
      isPair = isExplicitPair = false;
      if (ch === 63) {
        const following = state.input.charCodeAt(state.position + 1);
        if (isWsOrEol(following)) {
          isPair = isExplicitPair = true;
          state.position++;
          skipSeparationSpace(state, true, nodeIndent);
        }
      }
      _line = state.line;
      _lineStart = state.lineStart;
      _pos = state.position;
      composeNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true);
      keyTag = state.tag;
      keyNode = state.result;
      skipSeparationSpace(state, true, nodeIndent);
      ch = state.input.charCodeAt(state.position);
      if ((isExplicitPair || state.line === _line) && ch === 58) {
        isPair = true;
        ch = state.input.charCodeAt(++state.position);
        skipSeparationSpace(state, true, nodeIndent);
        composeNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true);
        valueNode = state.result;
      }
      if (isMapping) {
        storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, _line, _lineStart, _pos);
      } else if (isPair) {
        _result.push(storeMappingPair(state, null, overridableKeys, keyTag, keyNode, valueNode, _line, _lineStart, _pos));
      } else {
        _result.push(keyNode);
      }
      skipSeparationSpace(state, true, nodeIndent);
      ch = state.input.charCodeAt(state.position);
      if (ch === 44) {
        readNext = true;
        ch = state.input.charCodeAt(++state.position);
      } else {
        readNext = false;
      }
    }
    throwError(state, "unexpected end of the stream within a flow collection");
  }
  function readBlockScalar(state, nodeIndent) {
    let folding;
    let chomping = CHOMPING_CLIP;
    let didReadContent = false;
    let detectedIndent = false;
    let textIndent = nodeIndent;
    let emptyLines = 0;
    let atMoreIndented = false;
    let tmp;
    let ch = state.input.charCodeAt(state.position);
    if (ch === 124) {
      folding = false;
    } else if (ch === 62) {
      folding = true;
    } else {
      return false;
    }
    state.kind = "scalar";
    state.result = "";
    while (ch !== 0) {
      ch = state.input.charCodeAt(++state.position);
      if (ch === 43 || ch === 45) {
        if (CHOMPING_CLIP === chomping) {
          chomping = ch === 43 ? CHOMPING_KEEP : CHOMPING_STRIP;
        } else {
          throwError(state, "repeat of a chomping mode identifier");
        }
      } else if ((tmp = fromDecimalCode(ch)) >= 0) {
        if (tmp === 0) {
          throwError(state, "bad explicit indentation width of a block scalar; it cannot be less than one");
        } else if (!detectedIndent) {
          textIndent = nodeIndent + tmp - 1;
          detectedIndent = true;
        } else {
          throwError(state, "repeat of an indentation width identifier");
        }
      } else {
        break;
      }
    }
    if (isWhiteSpace(ch)) {
      do {
        ch = state.input.charCodeAt(++state.position);
      } while (isWhiteSpace(ch));
      if (ch === 35) {
        do {
          ch = state.input.charCodeAt(++state.position);
        } while (!isEol(ch) && ch !== 0);
      }
    }
    while (ch !== 0) {
      readLineBreak(state);
      state.lineIndent = 0;
      ch = state.input.charCodeAt(state.position);
      while ((!detectedIndent || state.lineIndent < textIndent) && ch === 32) {
        state.lineIndent++;
        ch = state.input.charCodeAt(++state.position);
      }
      if (!detectedIndent && state.lineIndent > textIndent) {
        textIndent = state.lineIndent;
      }
      if (isEol(ch)) {
        emptyLines++;
        continue;
      }
      if (!detectedIndent && textIndent === 0) {
        throwError(state, "missing indentation for block scalar");
      }
      if (state.lineIndent < textIndent) {
        if (chomping === CHOMPING_KEEP) {
          state.result += common2.repeat("\n", didReadContent ? 1 + emptyLines : emptyLines);
        } else if (chomping === CHOMPING_CLIP) {
          if (didReadContent) {
            state.result += "\n";
          }
        }
        break;
      }
      if (folding) {
        if (isWhiteSpace(ch)) {
          atMoreIndented = true;
          state.result += common2.repeat("\n", didReadContent ? 1 + emptyLines : emptyLines);
        } else if (atMoreIndented) {
          atMoreIndented = false;
          state.result += common2.repeat("\n", emptyLines + 1);
        } else if (emptyLines === 0) {
          if (didReadContent) {
            state.result += " ";
          }
        } else {
          state.result += common2.repeat("\n", emptyLines);
        }
      } else {
        state.result += common2.repeat("\n", didReadContent ? 1 + emptyLines : emptyLines);
      }
      didReadContent = true;
      detectedIndent = true;
      emptyLines = 0;
      const captureStart = state.position;
      while (!isEol(ch) && ch !== 0) {
        ch = state.input.charCodeAt(++state.position);
      }
      captureSegment(state, captureStart, state.position, false);
    }
    return true;
  }
  function readBlockSequence(state, nodeIndent) {
    const _tag = state.tag;
    const _anchor = state.anchor;
    const _result = [];
    let detected = false;
    if (state.firstTabInLine !== -1) return false;
    if (state.anchor !== null) {
      storeAnchor(state, state.anchor, _result);
    }
    let ch = state.input.charCodeAt(state.position);
    while (ch !== 0) {
      if (state.firstTabInLine !== -1) {
        state.position = state.firstTabInLine;
        throwError(state, "tab characters must not be used in indentation");
      }
      if (ch !== 45) {
        break;
      }
      const following = state.input.charCodeAt(state.position + 1);
      if (!isWsOrEol(following)) {
        break;
      }
      detected = true;
      state.position++;
      if (skipSeparationSpace(state, true, -1)) {
        if (state.lineIndent <= nodeIndent) {
          _result.push(null);
          ch = state.input.charCodeAt(state.position);
          continue;
        }
      }
      const _line = state.line;
      composeNode(state, nodeIndent, CONTEXT_BLOCK_IN, false, true);
      _result.push(state.result);
      skipSeparationSpace(state, true, -1);
      ch = state.input.charCodeAt(state.position);
      if ((state.line === _line || state.lineIndent > nodeIndent) && ch !== 0) {
        throwError(state, "bad indentation of a sequence entry");
      } else if (state.lineIndent < nodeIndent) {
        break;
      }
    }
    if (detected) {
      state.tag = _tag;
      state.anchor = _anchor;
      state.kind = "sequence";
      state.result = _result;
      return true;
    }
    return false;
  }
  function readBlockMapping(state, nodeIndent, flowIndent) {
    let allowCompact;
    let _keyLine;
    let _keyLineStart;
    let _keyPos;
    const _tag = state.tag;
    const _anchor = state.anchor;
    const _result = {};
    const overridableKeys = /* @__PURE__ */ Object.create(null);
    let keyTag = null;
    let keyNode = null;
    let valueNode = null;
    let atExplicitKey = false;
    let detected = false;
    if (state.firstTabInLine !== -1) return false;
    if (state.anchor !== null) {
      storeAnchor(state, state.anchor, _result);
    }
    let ch = state.input.charCodeAt(state.position);
    while (ch !== 0) {
      if (!atExplicitKey && state.firstTabInLine !== -1) {
        state.position = state.firstTabInLine;
        throwError(state, "tab characters must not be used in indentation");
      }
      const following = state.input.charCodeAt(state.position + 1);
      const _line = state.line;
      if ((ch === 63 || ch === 58) && isWsOrEol(following)) {
        if (ch === 63) {
          if (atExplicitKey) {
            storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
            keyTag = keyNode = valueNode = null;
          }
          detected = true;
          atExplicitKey = true;
          allowCompact = true;
        } else if (atExplicitKey) {
          atExplicitKey = false;
          allowCompact = true;
        } else {
          throwError(state, "incomplete explicit mapping pair; a key node is missed; or followed by a non-tabulated empty line");
        }
        state.position += 1;
        ch = following;
      } else {
        _keyLine = state.line;
        _keyLineStart = state.lineStart;
        _keyPos = state.position;
        if (!composeNode(state, flowIndent, CONTEXT_FLOW_OUT, false, true)) {
          break;
        }
        if (state.line === _line) {
          ch = state.input.charCodeAt(state.position);
          while (isWhiteSpace(ch)) {
            ch = state.input.charCodeAt(++state.position);
          }
          if (ch === 58) {
            ch = state.input.charCodeAt(++state.position);
            if (!isWsOrEol(ch)) {
              throwError(state, "a whitespace character is expected after the key-value separator within a block mapping");
            }
            if (atExplicitKey) {
              storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
              keyTag = keyNode = valueNode = null;
            }
            detected = true;
            atExplicitKey = false;
            allowCompact = false;
            keyTag = state.tag;
            keyNode = state.result;
          } else if (detected) {
            throwError(state, "can not read an implicit mapping pair; a colon is missed");
          } else {
            state.tag = _tag;
            state.anchor = _anchor;
            return true;
          }
        } else if (detected) {
          throwError(state, "can not read a block mapping entry; a multiline key may not be an implicit key");
        } else {
          state.tag = _tag;
          state.anchor = _anchor;
          return true;
        }
      }
      if (state.line === _line || state.lineIndent > nodeIndent) {
        if (atExplicitKey) {
          _keyLine = state.line;
          _keyLineStart = state.lineStart;
          _keyPos = state.position;
        }
        if (composeNode(state, nodeIndent, CONTEXT_BLOCK_OUT, true, allowCompact)) {
          if (atExplicitKey) {
            keyNode = state.result;
          } else {
            valueNode = state.result;
          }
        }
        if (!atExplicitKey) {
          storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, _keyLine, _keyLineStart, _keyPos);
          keyTag = keyNode = valueNode = null;
        }
        skipSeparationSpace(state, true, -1);
        ch = state.input.charCodeAt(state.position);
      }
      if ((state.line === _line || state.lineIndent > nodeIndent) && ch !== 0) {
        throwError(state, "bad indentation of a mapping entry");
      } else if (state.lineIndent < nodeIndent) {
        break;
      }
    }
    if (atExplicitKey) {
      storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
    }
    if (detected) {
      state.tag = _tag;
      state.anchor = _anchor;
      state.kind = "mapping";
      state.result = _result;
    }
    return detected;
  }
  function readTagProperty(state) {
    let isVerbatim = false;
    let isNamed = false;
    let tagHandle;
    let tagName;
    let ch = state.input.charCodeAt(state.position);
    if (ch !== 33) return false;
    if (state.tag !== null) {
      throwError(state, "duplication of a tag property");
    }
    ch = state.input.charCodeAt(++state.position);
    if (ch === 60) {
      isVerbatim = true;
      ch = state.input.charCodeAt(++state.position);
    } else if (ch === 33) {
      isNamed = true;
      tagHandle = "!!";
      ch = state.input.charCodeAt(++state.position);
    } else {
      tagHandle = "!";
    }
    let _position = state.position;
    if (isVerbatim) {
      do {
        ch = state.input.charCodeAt(++state.position);
      } while (ch !== 0 && ch !== 62);
      if (state.position < state.length) {
        tagName = state.input.slice(_position, state.position);
        ch = state.input.charCodeAt(++state.position);
      } else {
        throwError(state, "unexpected end of the stream within a verbatim tag");
      }
    } else {
      while (ch !== 0 && !isWsOrEol(ch)) {
        if (ch === 33) {
          if (!isNamed) {
            tagHandle = state.input.slice(_position - 1, state.position + 1);
            if (!PATTERN_TAG_HANDLE.test(tagHandle)) {
              throwError(state, "named tag handle cannot contain such characters");
            }
            isNamed = true;
            _position = state.position + 1;
          } else {
            throwError(state, "tag suffix cannot contain exclamation marks");
          }
        }
        ch = state.input.charCodeAt(++state.position);
      }
      tagName = state.input.slice(_position, state.position);
      if (PATTERN_FLOW_INDICATORS.test(tagName)) {
        throwError(state, "tag suffix cannot contain flow indicator characters");
      }
    }
    if (tagName && !PATTERN_TAG_URI.test(tagName)) {
      throwError(state, "tag name cannot contain such characters: " + tagName);
    }
    try {
      tagName = decodeURIComponent(tagName);
    } catch (err) {
      throwError(state, "tag name is malformed: " + tagName);
    }
    if (isVerbatim) {
      state.tag = tagName;
    } else if (_hasOwnProperty.call(state.tagMap, tagHandle)) {
      state.tag = state.tagMap[tagHandle] + tagName;
    } else if (tagHandle === "!") {
      state.tag = "!" + tagName;
    } else if (tagHandle === "!!") {
      state.tag = "tag:yaml.org,2002:" + tagName;
    } else {
      throwError(state, 'undeclared tag handle "' + tagHandle + '"');
    }
    return true;
  }
  function readAnchorProperty(state) {
    let ch = state.input.charCodeAt(state.position);
    if (ch !== 38) return false;
    if (state.anchor !== null) {
      throwError(state, "duplication of an anchor property");
    }
    ch = state.input.charCodeAt(++state.position);
    const _position = state.position;
    while (ch !== 0 && !isWsOrEol(ch) && !isFlowIndicator(ch)) {
      ch = state.input.charCodeAt(++state.position);
    }
    if (state.position === _position) {
      throwError(state, "name of an anchor node must contain at least one character");
    }
    state.anchor = state.input.slice(_position, state.position);
    return true;
  }
  function readAlias(state) {
    let ch = state.input.charCodeAt(state.position);
    if (ch !== 42) return false;
    ch = state.input.charCodeAt(++state.position);
    const _position = state.position;
    while (ch !== 0 && !isWsOrEol(ch) && !isFlowIndicator(ch)) {
      ch = state.input.charCodeAt(++state.position);
    }
    if (state.position === _position) {
      throwError(state, "name of an alias node must contain at least one character");
    }
    const alias = state.input.slice(_position, state.position);
    if (!_hasOwnProperty.call(state.anchorMap, alias)) {
      throwError(state, 'unidentified alias "' + alias + '"');
    }
    state.result = state.anchorMap[alias];
    skipSeparationSpace(state, true, -1);
    return true;
  }
  function tryReadBlockMappingFromProperty(state, propertyStart, nodeIndent, flowIndent) {
    const fallbackState = snapshotState(state);
    beginAnchorTransaction(state);
    restoreState(state, propertyStart);
    state.tag = null;
    state.anchor = null;
    state.kind = null;
    state.result = null;
    if (readBlockMapping(state, nodeIndent, flowIndent) && state.kind === "mapping") {
      commitAnchorTransaction(state);
      return true;
    }
    rollbackAnchorTransaction(state);
    restoreState(state, fallbackState);
    return false;
  }
  function composeNode(state, parentIndent, nodeContext, allowToSeek, allowCompact) {
    let allowBlockScalars;
    let allowBlockCollections;
    let indentStatus = 1;
    let atNewLine = false;
    let hasContent = false;
    let propertyStart = null;
    let type2;
    let flowIndent;
    let blockIndent;
    if (state.depth >= state.maxDepth) {
      throwError(state, "nesting exceeded maxDepth (" + state.maxDepth + ")");
    }
    state.depth += 1;
    if (state.listener !== null) {
      state.listener("open", state);
    }
    state.tag = null;
    state.anchor = null;
    state.kind = null;
    state.result = null;
    const allowBlockStyles = allowBlockScalars = allowBlockCollections = CONTEXT_BLOCK_OUT === nodeContext || CONTEXT_BLOCK_IN === nodeContext;
    if (allowToSeek) {
      if (skipSeparationSpace(state, true, -1)) {
        atNewLine = true;
        if (state.lineIndent > parentIndent) {
          indentStatus = 1;
        } else if (state.lineIndent === parentIndent) {
          indentStatus = 0;
        } else if (state.lineIndent < parentIndent) {
          indentStatus = -1;
        }
      }
    }
    if (indentStatus === 1) {
      while (true) {
        const ch = state.input.charCodeAt(state.position);
        const propertyState = snapshotState(state);
        if (atNewLine && (ch === 33 && state.tag !== null || ch === 38 && state.anchor !== null)) {
          break;
        }
        if (!readTagProperty(state) && !readAnchorProperty(state)) {
          break;
        }
        if (propertyStart === null) {
          propertyStart = propertyState;
        }
        if (skipSeparationSpace(state, true, -1)) {
          atNewLine = true;
          allowBlockCollections = allowBlockStyles;
          if (state.lineIndent > parentIndent) {
            indentStatus = 1;
          } else if (state.lineIndent === parentIndent) {
            indentStatus = 0;
          } else if (state.lineIndent < parentIndent) {
            indentStatus = -1;
          }
        } else {
          allowBlockCollections = false;
        }
      }
    }
    if (allowBlockCollections) {
      allowBlockCollections = atNewLine || allowCompact;
    }
    if (indentStatus === 1 || CONTEXT_BLOCK_OUT === nodeContext) {
      if (CONTEXT_FLOW_IN === nodeContext || CONTEXT_FLOW_OUT === nodeContext) {
        flowIndent = parentIndent;
      } else {
        flowIndent = parentIndent + 1;
      }
      blockIndent = state.position - state.lineStart;
      if (indentStatus === 1) {
        if (allowBlockCollections && (readBlockSequence(state, blockIndent) || readBlockMapping(state, blockIndent, flowIndent)) || readFlowCollection(state, flowIndent)) {
          hasContent = true;
        } else {
          const ch = state.input.charCodeAt(state.position);
          if (propertyStart !== null && allowBlockStyles && !allowBlockCollections && ch !== 124 && ch !== 62 && tryReadBlockMappingFromProperty(
            state,
            propertyStart,
            propertyStart.position - propertyStart.lineStart,
            flowIndent
          )) {
            hasContent = true;
          } else if (allowBlockScalars && readBlockScalar(state, flowIndent) || readSingleQuotedScalar(state, flowIndent) || readDoubleQuotedScalar(state, flowIndent)) {
            hasContent = true;
          } else if (readAlias(state)) {
            hasContent = true;
            if (state.tag !== null || state.anchor !== null) {
              throwError(state, "alias node should not have any properties");
            }
          } else if (readPlainScalar(state, flowIndent, CONTEXT_FLOW_IN === nodeContext)) {
            hasContent = true;
            if (state.tag === null) {
              state.tag = "?";
            }
          }
          if (state.anchor !== null) {
            storeAnchor(state, state.anchor, state.result);
          }
        }
      } else if (indentStatus === 0) {
        hasContent = allowBlockCollections && readBlockSequence(state, blockIndent);
      }
    }
    if (state.tag === null) {
      if (state.anchor !== null) {
        storeAnchor(state, state.anchor, state.result);
      }
    } else if (state.tag === "?") {
      if (state.result !== null && state.kind !== "scalar") {
        throwError(state, 'unacceptable node kind for !<?> tag; it should be "scalar", not "' + state.kind + '"');
      }
      for (let typeIndex = 0, typeQuantity = state.implicitTypes.length; typeIndex < typeQuantity; typeIndex += 1) {
        type2 = state.implicitTypes[typeIndex];
        if (type2.resolve(state.result)) {
          state.result = type2.construct(state.result);
          state.tag = type2.tag;
          if (state.anchor !== null) {
            storeAnchor(state, state.anchor, state.result);
          }
          break;
        }
      }
    } else if (state.tag !== "!") {
      if (_hasOwnProperty.call(state.typeMap[state.kind || "fallback"], state.tag)) {
        type2 = state.typeMap[state.kind || "fallback"][state.tag];
      } else {
        type2 = null;
        const typeList = state.typeMap.multi[state.kind || "fallback"];
        for (let typeIndex = 0, typeQuantity = typeList.length; typeIndex < typeQuantity; typeIndex += 1) {
          if (state.tag.slice(0, typeList[typeIndex].tag.length) === typeList[typeIndex].tag) {
            type2 = typeList[typeIndex];
            break;
          }
        }
      }
      if (!type2) {
        throwError(state, "unknown tag !<" + state.tag + ">");
      }
      if (state.result !== null && type2.kind !== state.kind) {
        throwError(state, "unacceptable node kind for !<" + state.tag + '> tag; it should be "' + type2.kind + '", not "' + state.kind + '"');
      }
      if (!type2.resolve(state.result, state.tag)) {
        throwError(state, "cannot resolve a node with !<" + state.tag + "> explicit tag");
      } else {
        state.result = type2.construct(state.result, state.tag);
        if (state.anchor !== null) {
          storeAnchor(state, state.anchor, state.result);
        }
      }
    }
    if (state.listener !== null) {
      state.listener("close", state);
    }
    state.depth -= 1;
    return state.tag !== null || state.anchor !== null || hasContent;
  }
  function readDocument(state) {
    const documentStart = state.position;
    let hasDirectives = false;
    let ch;
    state.version = null;
    state.checkLineBreaks = state.legacy;
    state.tagMap = /* @__PURE__ */ Object.create(null);
    state.anchorMap = /* @__PURE__ */ Object.create(null);
    while ((ch = state.input.charCodeAt(state.position)) !== 0) {
      skipSeparationSpace(state, true, -1);
      ch = state.input.charCodeAt(state.position);
      if (state.lineIndent > 0 || ch !== 37) {
        break;
      }
      hasDirectives = true;
      ch = state.input.charCodeAt(++state.position);
      let _position = state.position;
      while (ch !== 0 && !isWsOrEol(ch)) {
        ch = state.input.charCodeAt(++state.position);
      }
      const directiveName = state.input.slice(_position, state.position);
      const directiveArgs = [];
      if (directiveName.length < 1) {
        throwError(state, "directive name must not be less than one character in length");
      }
      while (ch !== 0) {
        while (isWhiteSpace(ch)) {
          ch = state.input.charCodeAt(++state.position);
        }
        if (ch === 35) {
          do {
            ch = state.input.charCodeAt(++state.position);
          } while (ch !== 0 && !isEol(ch));
          break;
        }
        if (isEol(ch)) break;
        _position = state.position;
        while (ch !== 0 && !isWsOrEol(ch)) {
          ch = state.input.charCodeAt(++state.position);
        }
        directiveArgs.push(state.input.slice(_position, state.position));
      }
      if (ch !== 0) readLineBreak(state);
      if (_hasOwnProperty.call(directiveHandlers, directiveName)) {
        directiveHandlers[directiveName](state, directiveName, directiveArgs);
      } else {
        throwWarning(state, 'unknown document directive "' + directiveName + '"');
      }
    }
    skipSeparationSpace(state, true, -1);
    if (state.lineIndent === 0 && state.input.charCodeAt(state.position) === 45 && state.input.charCodeAt(state.position + 1) === 45 && state.input.charCodeAt(state.position + 2) === 45) {
      state.position += 3;
      skipSeparationSpace(state, true, -1);
    } else if (hasDirectives) {
      throwError(state, "directives end mark is expected");
    }
    composeNode(state, state.lineIndent - 1, CONTEXT_BLOCK_OUT, false, true);
    skipSeparationSpace(state, true, -1);
    if (state.checkLineBreaks && PATTERN_NON_ASCII_LINE_BREAKS.test(state.input.slice(documentStart, state.position))) {
      throwWarning(state, "non-ASCII line breaks are interpreted as content");
    }
    state.documents.push(state.result);
    if (state.position === state.lineStart && testDocumentSeparator(state)) {
      if (state.input.charCodeAt(state.position) === 46) {
        state.position += 3;
        skipSeparationSpace(state, true, -1);
      }
      return;
    }
    if (state.position < state.length - 1) {
      throwError(state, "end of the stream or a document separator is expected");
    }
  }
  function loadDocuments(input, options) {
    input = String(input);
    options = options || {};
    if (input.length !== 0) {
      if (input.charCodeAt(input.length - 1) !== 10 && input.charCodeAt(input.length - 1) !== 13) {
        input += "\n";
      }
      if (input.charCodeAt(0) === 65279) {
        input = input.slice(1);
      }
    }
    const state = new State(input, options);
    const nullpos = input.indexOf("\0");
    if (nullpos !== -1) {
      state.position = nullpos;
      throwError(state, "null byte is not allowed in input");
    }
    state.input += "\0";
    while (state.input.charCodeAt(state.position) === 32) {
      state.lineIndent += 1;
      state.position += 1;
    }
    while (state.position < state.length - 1) {
      readDocument(state);
    }
    return state.documents;
  }
  function loadAll2(input, iterator, options) {
    if (iterator !== null && typeof iterator === "object" && typeof options === "undefined") {
      options = iterator;
      iterator = null;
    }
    const documents = loadDocuments(input, options);
    if (typeof iterator !== "function") {
      return documents;
    }
    for (let index = 0, length = documents.length; index < length; index += 1) {
      iterator(documents[index]);
    }
  }
  function load2(input, options) {
    const documents = loadDocuments(input, options);
    if (documents.length === 0) {
      return void 0;
    } else if (documents.length === 1) {
      return documents[0];
    }
    throw new YAMLException2("expected a single document in the stream, but found more");
  }
  loader.loadAll = loadAll2;
  loader.load = load2;
  return loader;
}
var dumper = {};
var hasRequiredDumper;
function requireDumper() {
  if (hasRequiredDumper) return dumper;
  hasRequiredDumper = 1;
  const common2 = requireCommon();
  const YAMLException2 = requireException();
  const DEFAULT_SCHEMA2 = require_default();
  const _toString = Object.prototype.toString;
  const _hasOwnProperty = Object.prototype.hasOwnProperty;
  const CHAR_BOM = 65279;
  const CHAR_TAB = 9;
  const CHAR_LINE_FEED = 10;
  const CHAR_CARRIAGE_RETURN = 13;
  const CHAR_SPACE = 32;
  const CHAR_EXCLAMATION = 33;
  const CHAR_DOUBLE_QUOTE = 34;
  const CHAR_SHARP = 35;
  const CHAR_PERCENT = 37;
  const CHAR_AMPERSAND = 38;
  const CHAR_SINGLE_QUOTE = 39;
  const CHAR_ASTERISK = 42;
  const CHAR_COMMA = 44;
  const CHAR_MINUS = 45;
  const CHAR_COLON = 58;
  const CHAR_EQUALS = 61;
  const CHAR_GREATER_THAN = 62;
  const CHAR_QUESTION = 63;
  const CHAR_COMMERCIAL_AT = 64;
  const CHAR_LEFT_SQUARE_BRACKET = 91;
  const CHAR_RIGHT_SQUARE_BRACKET = 93;
  const CHAR_GRAVE_ACCENT = 96;
  const CHAR_LEFT_CURLY_BRACKET = 123;
  const CHAR_VERTICAL_LINE = 124;
  const CHAR_RIGHT_CURLY_BRACKET = 125;
  const ESCAPE_SEQUENCES = {};
  ESCAPE_SEQUENCES[0] = "\\0";
  ESCAPE_SEQUENCES[7] = "\\a";
  ESCAPE_SEQUENCES[8] = "\\b";
  ESCAPE_SEQUENCES[9] = "\\t";
  ESCAPE_SEQUENCES[10] = "\\n";
  ESCAPE_SEQUENCES[11] = "\\v";
  ESCAPE_SEQUENCES[12] = "\\f";
  ESCAPE_SEQUENCES[13] = "\\r";
  ESCAPE_SEQUENCES[27] = "\\e";
  ESCAPE_SEQUENCES[34] = '\\"';
  ESCAPE_SEQUENCES[92] = "\\\\";
  ESCAPE_SEQUENCES[133] = "\\N";
  ESCAPE_SEQUENCES[160] = "\\_";
  ESCAPE_SEQUENCES[8232] = "\\L";
  ESCAPE_SEQUENCES[8233] = "\\P";
  const DEPRECATED_BOOLEANS_SYNTAX = [
    "y",
    "Y",
    "yes",
    "Yes",
    "YES",
    "on",
    "On",
    "ON",
    "n",
    "N",
    "no",
    "No",
    "NO",
    "off",
    "Off",
    "OFF"
  ];
  const DEPRECATED_BASE60_SYNTAX = /^[-+]?[0-9_]+(?::[0-9_]+)+(?:\.[0-9_]*)?$/;
  function compileStyleMap(schema2, map2) {
    if (map2 === null) return {};
    const result = {};
    const keys = Object.keys(map2);
    for (let index = 0, length = keys.length; index < length; index += 1) {
      let tag = keys[index];
      let style = String(map2[tag]);
      if (tag.slice(0, 2) === "!!") {
        tag = "tag:yaml.org,2002:" + tag.slice(2);
      }
      const type2 = schema2.compiledTypeMap["fallback"][tag];
      if (type2 && _hasOwnProperty.call(type2.styleAliases, style)) {
        style = type2.styleAliases[style];
      }
      result[tag] = style;
    }
    return result;
  }
  function encodeHex(character) {
    let handle;
    let length;
    const string = character.toString(16).toUpperCase();
    if (character <= 255) {
      handle = "x";
      length = 2;
    } else if (character <= 65535) {
      handle = "u";
      length = 4;
    } else if (character <= 4294967295) {
      handle = "U";
      length = 8;
    } else {
      throw new YAMLException2("code point within a string may not be greater than 0xFFFFFFFF");
    }
    return "\\" + handle + common2.repeat("0", length - string.length) + string;
  }
  const QUOTING_TYPE_SINGLE = 1;
  const QUOTING_TYPE_DOUBLE = 2;
  function State(options) {
    this.schema = options["schema"] || DEFAULT_SCHEMA2;
    this.indent = Math.max(1, options["indent"] || 2);
    this.noArrayIndent = options["noArrayIndent"] || false;
    this.skipInvalid = options["skipInvalid"] || false;
    this.flowLevel = common2.isNothing(options["flowLevel"]) ? -1 : options["flowLevel"];
    this.styleMap = compileStyleMap(this.schema, options["styles"] || null);
    this.sortKeys = options["sortKeys"] || false;
    this.lineWidth = options["lineWidth"] || 80;
    this.noRefs = options["noRefs"] || false;
    this.noCompatMode = options["noCompatMode"] || false;
    this.condenseFlow = options["condenseFlow"] || false;
    this.quotingType = options["quotingType"] === '"' ? QUOTING_TYPE_DOUBLE : QUOTING_TYPE_SINGLE;
    this.forceQuotes = options["forceQuotes"] || false;
    this.replacer = typeof options["replacer"] === "function" ? options["replacer"] : null;
    this.implicitTypes = this.schema.compiledImplicit;
    this.explicitTypes = this.schema.compiledExplicit;
    this.tag = null;
    this.result = "";
    this.duplicates = [];
    this.usedDuplicates = null;
  }
  function indentString(string, spaces) {
    const ind = common2.repeat(" ", spaces);
    let position = 0;
    let result = "";
    const length = string.length;
    while (position < length) {
      let line;
      const next = string.indexOf("\n", position);
      if (next === -1) {
        line = string.slice(position);
        position = length;
      } else {
        line = string.slice(position, next + 1);
        position = next + 1;
      }
      if (line.length && line !== "\n") result += ind;
      result += line;
    }
    return result;
  }
  function generateNextLine(state, level) {
    return "\n" + common2.repeat(" ", state.indent * level);
  }
  function testImplicitResolving(state, str2) {
    for (let index = 0, length = state.implicitTypes.length; index < length; index += 1) {
      const type2 = state.implicitTypes[index];
      if (type2.resolve(str2)) {
        return true;
      }
    }
    return false;
  }
  function isWhitespace(c) {
    return c === CHAR_SPACE || c === CHAR_TAB;
  }
  function isPrintable(c) {
    return c >= 32 && c <= 126 || c >= 161 && c <= 55295 && c !== 8232 && c !== 8233 || c >= 57344 && c <= 65533 && c !== CHAR_BOM || c >= 65536 && c <= 1114111;
  }
  function isNsCharOrWhitespace(c) {
    return isPrintable(c) && c !== CHAR_BOM && // - b-char
    c !== CHAR_CARRIAGE_RETURN && c !== CHAR_LINE_FEED;
  }
  function isPlainSafe(c, prev, inblock) {
    const cIsNsCharOrWhitespace = isNsCharOrWhitespace(c);
    const cIsNsChar = cIsNsCharOrWhitespace && !isWhitespace(c);
    return (
      // ns-plain-safe
      (inblock ? cIsNsCharOrWhitespace : cIsNsCharOrWhitespace && // - c-flow-indicator
      c !== CHAR_COMMA && c !== CHAR_LEFT_SQUARE_BRACKET && c !== CHAR_RIGHT_SQUARE_BRACKET && c !== CHAR_LEFT_CURLY_BRACKET && c !== CHAR_RIGHT_CURLY_BRACKET) && // ns-plain-char
      c !== CHAR_SHARP && // false on '#'
      !(prev === CHAR_COLON && !cIsNsChar) || // false on ': '
      isNsCharOrWhitespace(prev) && !isWhitespace(prev) && c === CHAR_SHARP || // change to true on '[^ ]#'
      prev === CHAR_COLON && cIsNsChar
    );
  }
  function isPlainSafeFirst(c) {
    return isPrintable(c) && c !== CHAR_BOM && !isWhitespace(c) && // - s-white
    // - (c-indicator ::=
    // “-” | “?” | “:” | “,” | “[” | “]” | “{” | “}”
    c !== CHAR_MINUS && c !== CHAR_QUESTION && c !== CHAR_COLON && c !== CHAR_COMMA && c !== CHAR_LEFT_SQUARE_BRACKET && c !== CHAR_RIGHT_SQUARE_BRACKET && c !== CHAR_LEFT_CURLY_BRACKET && c !== CHAR_RIGHT_CURLY_BRACKET && // | “#” | “&” | “*” | “!” | “|” | “=” | “>” | “'” | “"”
    c !== CHAR_SHARP && c !== CHAR_AMPERSAND && c !== CHAR_ASTERISK && c !== CHAR_EXCLAMATION && c !== CHAR_VERTICAL_LINE && c !== CHAR_EQUALS && c !== CHAR_GREATER_THAN && c !== CHAR_SINGLE_QUOTE && c !== CHAR_DOUBLE_QUOTE && // | “%” | “@” | “`”)
    c !== CHAR_PERCENT && c !== CHAR_COMMERCIAL_AT && c !== CHAR_GRAVE_ACCENT;
  }
  function isPlainSafeLast(c) {
    return !isWhitespace(c) && c !== CHAR_COLON;
  }
  function codePointAt(string, pos) {
    const first = string.charCodeAt(pos);
    let second;
    if (first >= 55296 && first <= 56319 && pos + 1 < string.length) {
      second = string.charCodeAt(pos + 1);
      if (second >= 56320 && second <= 57343) {
        return (first - 55296) * 1024 + second - 56320 + 65536;
      }
    }
    return first;
  }
  function needIndentIndicator(string) {
    const leadingSpaceRe = /^\n* /;
    return leadingSpaceRe.test(string);
  }
  const STYLE_PLAIN = 1;
  const STYLE_SINGLE = 2;
  const STYLE_LITERAL = 3;
  const STYLE_FOLDED = 4;
  const STYLE_DOUBLE = 5;
  function chooseScalarStyle(string, singleLineOnly, indentPerLevel, lineWidth, testAmbiguousType, quotingType, forceQuotes, inblock) {
    let i;
    let char = 0;
    let prevChar = null;
    let hasLineBreak = false;
    let hasFoldableLine = false;
    const shouldTrackWidth = lineWidth !== -1;
    let previousLineBreak = -1;
    let plain = isPlainSafeFirst(codePointAt(string, 0)) && isPlainSafeLast(codePointAt(string, string.length - 1));
    if (singleLineOnly || forceQuotes) {
      for (i = 0; i < string.length; char >= 65536 ? i += 2 : i++) {
        char = codePointAt(string, i);
        if (!isPrintable(char)) {
          return STYLE_DOUBLE;
        }
        plain = plain && isPlainSafe(char, prevChar, inblock);
        prevChar = char;
      }
    } else {
      for (i = 0; i < string.length; char >= 65536 ? i += 2 : i++) {
        char = codePointAt(string, i);
        if (char === CHAR_LINE_FEED) {
          hasLineBreak = true;
          if (shouldTrackWidth) {
            hasFoldableLine = hasFoldableLine || // Foldable line = too long, and not more-indented.
            i - previousLineBreak - 1 > lineWidth && string[previousLineBreak + 1] !== " ";
            previousLineBreak = i;
          }
        } else if (!isPrintable(char)) {
          return STYLE_DOUBLE;
        }
        plain = plain && isPlainSafe(char, prevChar, inblock);
        prevChar = char;
      }
      hasFoldableLine = hasFoldableLine || shouldTrackWidth && (i - previousLineBreak - 1 > lineWidth && string[previousLineBreak + 1] !== " ");
    }
    if (!hasLineBreak && !hasFoldableLine) {
      if (plain && !forceQuotes && !testAmbiguousType(string)) {
        return STYLE_PLAIN;
      }
      return quotingType === QUOTING_TYPE_DOUBLE ? STYLE_DOUBLE : STYLE_SINGLE;
    }
    if (indentPerLevel > 9 && needIndentIndicator(string)) {
      return STYLE_DOUBLE;
    }
    if (!forceQuotes) {
      return hasFoldableLine ? STYLE_FOLDED : STYLE_LITERAL;
    }
    return quotingType === QUOTING_TYPE_DOUBLE ? STYLE_DOUBLE : STYLE_SINGLE;
  }
  function writeScalar(state, string, level, iskey, inblock) {
    state.dump = (function() {
      if (string.length === 0) {
        return state.quotingType === QUOTING_TYPE_DOUBLE ? '""' : "''";
      }
      if (!state.noCompatMode) {
        if (DEPRECATED_BOOLEANS_SYNTAX.indexOf(string) !== -1 || DEPRECATED_BASE60_SYNTAX.test(string)) {
          return state.quotingType === QUOTING_TYPE_DOUBLE ? '"' + string + '"' : "'" + string + "'";
        }
      }
      const indent = state.indent * Math.max(1, level);
      const lineWidth = state.lineWidth === -1 ? -1 : Math.max(Math.min(state.lineWidth, 40), state.lineWidth - indent);
      const singleLineOnly = iskey || // No block styles in flow mode.
      state.flowLevel > -1 && level >= state.flowLevel;
      function testAmbiguity(string2) {
        return testImplicitResolving(state, string2);
      }
      switch (chooseScalarStyle(
        string,
        singleLineOnly,
        state.indent,
        lineWidth,
        testAmbiguity,
        state.quotingType,
        state.forceQuotes && !iskey,
        inblock
      )) {
        case STYLE_PLAIN:
          return string;
        case STYLE_SINGLE:
          return "'" + string.replace(/'/g, "''") + "'";
        case STYLE_LITERAL:
          return "|" + blockHeader(string, state.indent) + dropEndingNewline(indentString(string, indent));
        case STYLE_FOLDED:
          return ">" + blockHeader(string, state.indent) + dropEndingNewline(indentString(foldString(string, lineWidth), indent));
        case STYLE_DOUBLE:
          return '"' + escapeString(string) + '"';
        default:
          throw new YAMLException2("impossible error: invalid scalar style");
      }
    })();
  }
  function blockHeader(string, indentPerLevel) {
    const indentIndicator = needIndentIndicator(string) ? String(indentPerLevel) : "";
    const clip = string[string.length - 1] === "\n";
    const keep = clip && (string[string.length - 2] === "\n" || string === "\n");
    const chomp = keep ? "+" : clip ? "" : "-";
    return indentIndicator + chomp + "\n";
  }
  function dropEndingNewline(string) {
    return string[string.length - 1] === "\n" ? string.slice(0, -1) : string;
  }
  function foldString(string, width) {
    const lineRe = /(\n+)([^\n]*)/g;
    let result = (function() {
      let nextLF = string.indexOf("\n");
      nextLF = nextLF !== -1 ? nextLF : string.length;
      lineRe.lastIndex = nextLF;
      return foldLine(string.slice(0, nextLF), width);
    })();
    let prevMoreIndented = string[0] === "\n" || string[0] === " ";
    let moreIndented;
    let match;
    while (match = lineRe.exec(string)) {
      const prefix = match[1];
      const line = match[2];
      moreIndented = line[0] === " ";
      result += prefix + (!prevMoreIndented && !moreIndented && line !== "" ? "\n" : "") + foldLine(line, width);
      prevMoreIndented = moreIndented;
    }
    return result;
  }
  function foldLine(line, width) {
    if (line === "" || line[0] === " ") return line;
    const breakRe = / [^ ]/g;
    let match;
    let start = 0;
    let end;
    let curr = 0;
    let next = 0;
    let result = "";
    while (match = breakRe.exec(line)) {
      next = match.index;
      if (next - start > width) {
        end = curr > start ? curr : next;
        result += "\n" + line.slice(start, end);
        start = end + 1;
      }
      curr = next;
    }
    result += "\n";
    if (line.length - start > width && curr > start) {
      result += line.slice(start, curr) + "\n" + line.slice(curr + 1);
    } else {
      result += line.slice(start);
    }
    return result.slice(1);
  }
  function escapeString(string) {
    let result = "";
    let char = 0;
    for (let i = 0; i < string.length; char >= 65536 ? i += 2 : i++) {
      char = codePointAt(string, i);
      const escapeSeq = ESCAPE_SEQUENCES[char];
      if (!escapeSeq && isPrintable(char)) {
        result += string[i];
        if (char >= 65536) result += string[i + 1];
      } else {
        result += escapeSeq || encodeHex(char);
      }
    }
    return result;
  }
  function writeFlowSequence(state, level, object) {
    let _result = "";
    const _tag = state.tag;
    for (let index = 0, length = object.length; index < length; index += 1) {
      let value = object[index];
      if (state.replacer) {
        value = state.replacer.call(object, String(index), value);
      }
      if (writeNode(state, level, value, false, false) || typeof value === "undefined" && writeNode(state, level, null, false, false)) {
        if (_result !== "") _result += "," + (!state.condenseFlow ? " " : "");
        _result += state.dump;
      }
    }
    state.tag = _tag;
    state.dump = "[" + _result + "]";
  }
  function writeBlockSequence(state, level, object, compact) {
    let _result = "";
    const _tag = state.tag;
    for (let index = 0, length = object.length; index < length; index += 1) {
      let value = object[index];
      if (state.replacer) {
        value = state.replacer.call(object, String(index), value);
      }
      if (writeNode(state, level + 1, value, true, true, false, true) || typeof value === "undefined" && writeNode(state, level + 1, null, true, true, false, true)) {
        if (!compact || _result !== "") {
          _result += generateNextLine(state, level);
        }
        if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
          _result += "-";
        } else {
          _result += "- ";
        }
        _result += state.dump;
      }
    }
    state.tag = _tag;
    state.dump = _result || "[]";
  }
  function writeFlowMapping(state, level, object) {
    let _result = "";
    const _tag = state.tag;
    const objectKeyList = Object.keys(object);
    for (let index = 0, length = objectKeyList.length; index < length; index += 1) {
      let pairBuffer = "";
      if (_result !== "") pairBuffer += ", ";
      if (state.condenseFlow) pairBuffer += '"';
      const objectKey = objectKeyList[index];
      let objectValue = object[objectKey];
      if (state.replacer) {
        objectValue = state.replacer.call(object, objectKey, objectValue);
      }
      if (!writeNode(state, level, objectKey, false, false)) {
        continue;
      }
      if (state.dump.length > 1024) pairBuffer += "? ";
      pairBuffer += state.dump + (state.condenseFlow ? '"' : "") + ":" + (state.condenseFlow ? "" : " ");
      if (!writeNode(state, level, objectValue, false, false)) {
        continue;
      }
      pairBuffer += state.dump;
      _result += pairBuffer;
    }
    state.tag = _tag;
    state.dump = "{" + _result + "}";
  }
  function writeBlockMapping(state, level, object, compact) {
    let _result = "";
    const _tag = state.tag;
    const objectKeyList = Object.keys(object);
    if (state.sortKeys === true) {
      objectKeyList.sort();
    } else if (typeof state.sortKeys === "function") {
      objectKeyList.sort(state.sortKeys);
    } else if (state.sortKeys) {
      throw new YAMLException2("sortKeys must be a boolean or a function");
    }
    for (let index = 0, length = objectKeyList.length; index < length; index += 1) {
      let pairBuffer = "";
      if (!compact || _result !== "") {
        pairBuffer += generateNextLine(state, level);
      }
      const objectKey = objectKeyList[index];
      let objectValue = object[objectKey];
      if (state.replacer) {
        objectValue = state.replacer.call(object, objectKey, objectValue);
      }
      if (!writeNode(state, level + 1, objectKey, true, true, true)) {
        continue;
      }
      const explicitPair = state.tag !== null && state.tag !== "?" || state.dump && state.dump.length > 1024;
      if (explicitPair) {
        if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
          pairBuffer += "?";
        } else {
          pairBuffer += "? ";
        }
      }
      pairBuffer += state.dump;
      if (explicitPair) {
        pairBuffer += generateNextLine(state, level);
      }
      if (!writeNode(state, level + 1, objectValue, true, explicitPair)) {
        continue;
      }
      if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
        pairBuffer += ":";
      } else {
        pairBuffer += ": ";
      }
      pairBuffer += state.dump;
      _result += pairBuffer;
    }
    state.tag = _tag;
    state.dump = _result || "{}";
  }
  function detectType(state, object, explicit) {
    const typeList = explicit ? state.explicitTypes : state.implicitTypes;
    for (let index = 0, length = typeList.length; index < length; index += 1) {
      const type2 = typeList[index];
      if ((type2.instanceOf || type2.predicate) && (!type2.instanceOf || typeof object === "object" && object instanceof type2.instanceOf) && (!type2.predicate || type2.predicate(object))) {
        if (explicit) {
          if (type2.multi && type2.representName) {
            state.tag = type2.representName(object);
          } else {
            state.tag = type2.tag;
          }
        } else {
          state.tag = "?";
        }
        if (type2.represent) {
          const style = state.styleMap[type2.tag] || type2.defaultStyle;
          let _result;
          if (_toString.call(type2.represent) === "[object Function]") {
            _result = type2.represent(object, style);
          } else if (_hasOwnProperty.call(type2.represent, style)) {
            _result = type2.represent[style](object, style);
          } else {
            throw new YAMLException2("!<" + type2.tag + '> tag resolver accepts not "' + style + '" style');
          }
          state.dump = _result;
        }
        return true;
      }
    }
    return false;
  }
  function writeNode(state, level, object, block, compact, iskey, isblockseq) {
    state.tag = null;
    state.dump = object;
    if (!detectType(state, object, false)) {
      detectType(state, object, true);
    }
    const type2 = _toString.call(state.dump);
    const inblock = block;
    if (block) {
      block = state.flowLevel < 0 || state.flowLevel > level;
    }
    const objectOrArray = type2 === "[object Object]" || type2 === "[object Array]";
    let duplicateIndex;
    let duplicate;
    if (objectOrArray) {
      duplicateIndex = state.duplicates.indexOf(object);
      duplicate = duplicateIndex !== -1;
    }
    if (state.tag !== null && state.tag !== "?" || duplicate || state.indent !== 2 && level > 0) {
      compact = false;
    }
    if (duplicate && state.usedDuplicates[duplicateIndex]) {
      state.dump = "*ref_" + duplicateIndex;
    } else {
      if (objectOrArray && duplicate && !state.usedDuplicates[duplicateIndex]) {
        state.usedDuplicates[duplicateIndex] = true;
      }
      if (type2 === "[object Object]") {
        if (block && Object.keys(state.dump).length !== 0) {
          writeBlockMapping(state, level, state.dump, compact);
          if (duplicate) {
            state.dump = "&ref_" + duplicateIndex + state.dump;
          }
        } else {
          writeFlowMapping(state, level, state.dump);
          if (duplicate) {
            state.dump = "&ref_" + duplicateIndex + " " + state.dump;
          }
        }
      } else if (type2 === "[object Array]") {
        if (block && state.dump.length !== 0) {
          if (state.noArrayIndent && !isblockseq && level > 0) {
            writeBlockSequence(state, level - 1, state.dump, compact);
          } else {
            writeBlockSequence(state, level, state.dump, compact);
          }
          if (duplicate) {
            state.dump = "&ref_" + duplicateIndex + state.dump;
          }
        } else {
          writeFlowSequence(state, level, state.dump);
          if (duplicate) {
            state.dump = "&ref_" + duplicateIndex + " " + state.dump;
          }
        }
      } else if (type2 === "[object String]") {
        if (state.tag !== "?") {
          writeScalar(state, state.dump, level, iskey, inblock);
        }
      } else if (type2 === "[object Undefined]") {
        return false;
      } else {
        if (state.skipInvalid) return false;
        throw new YAMLException2("unacceptable kind of an object to dump " + type2);
      }
      if (state.tag !== null && state.tag !== "?") {
        let tagStr = encodeURI(
          state.tag[0] === "!" ? state.tag.slice(1) : state.tag
        ).replace(/!/g, "%21");
        if (state.tag[0] === "!") {
          tagStr = "!" + tagStr;
        } else if (tagStr.slice(0, 18) === "tag:yaml.org,2002:") {
          tagStr = "!!" + tagStr.slice(18);
        } else {
          tagStr = "!<" + tagStr + ">";
        }
        state.dump = tagStr + " " + state.dump;
      }
    }
    return true;
  }
  function getDuplicateReferences(object, state) {
    const objects = [];
    const duplicatesIndexes = [];
    inspectNode(object, objects, duplicatesIndexes);
    const length = duplicatesIndexes.length;
    for (let index = 0; index < length; index += 1) {
      state.duplicates.push(objects[duplicatesIndexes[index]]);
    }
    state.usedDuplicates = new Array(length);
  }
  function inspectNode(object, objects, duplicatesIndexes) {
    if (object !== null && typeof object === "object") {
      const index = objects.indexOf(object);
      if (index !== -1) {
        if (duplicatesIndexes.indexOf(index) === -1) {
          duplicatesIndexes.push(index);
        }
      } else {
        objects.push(object);
        if (Array.isArray(object)) {
          for (let i = 0, length = object.length; i < length; i += 1) {
            inspectNode(object[i], objects, duplicatesIndexes);
          }
        } else {
          const objectKeyList = Object.keys(object);
          for (let i = 0, length = objectKeyList.length; i < length; i += 1) {
            inspectNode(object[objectKeyList[i]], objects, duplicatesIndexes);
          }
        }
      }
    }
  }
  function dump2(input, options) {
    options = options || {};
    const state = new State(options);
    if (!state.noRefs) getDuplicateReferences(input, state);
    let value = input;
    if (state.replacer) {
      value = state.replacer.call({ "": value }, "", value);
    }
    if (writeNode(state, 0, value, true, true)) return state.dump + "\n";
    return "";
  }
  dumper.dump = dump2;
  return dumper;
}
var hasRequiredJsYaml;
function requireJsYaml() {
  if (hasRequiredJsYaml) return jsYaml;
  hasRequiredJsYaml = 1;
  const loader2 = requireLoader();
  const dumper2 = requireDumper();
  function renamed(from, to) {
    return function() {
      throw new Error("Function yaml." + from + " is removed in js-yaml 4. Use yaml." + to + " instead, which is now safe by default.");
    };
  }
  jsYaml.Type = requireType();
  jsYaml.Schema = requireSchema();
  jsYaml.FAILSAFE_SCHEMA = requireFailsafe();
  jsYaml.JSON_SCHEMA = requireJson();
  jsYaml.CORE_SCHEMA = requireCore();
  jsYaml.DEFAULT_SCHEMA = require_default();
  jsYaml.load = loader2.load;
  jsYaml.loadAll = loader2.loadAll;
  jsYaml.dump = dumper2.dump;
  jsYaml.YAMLException = requireException();
  jsYaml.types = {
    binary: requireBinary(),
    float: requireFloat(),
    map: requireMap(),
    null: require_null(),
    pairs: requirePairs(),
    set: requireSet(),
    timestamp: requireTimestamp(),
    bool: requireBool(),
    int: requireInt(),
    merge: requireMerge(),
    omap: requireOmap(),
    seq: requireSeq(),
    str: requireStr()
  };
  jsYaml.safeLoad = renamed("safeLoad", "load");
  jsYaml.safeLoadAll = renamed("safeLoadAll", "loadAll");
  jsYaml.safeDump = renamed("safeDump", "dump");
  return jsYaml;
}
var jsYamlExports = requireJsYaml();
var yaml = /* @__PURE__ */ getDefaultExportFromCjs(jsYamlExports);
var {
  Type,
  Schema,
  FAILSAFE_SCHEMA,
  JSON_SCHEMA,
  CORE_SCHEMA,
  DEFAULT_SCHEMA,
  load,
  loadAll,
  dump,
  YAMLException,
  types,
  safeLoad,
  safeLoadAll,
  safeDump
} = yaml;

// src/server/scan/util.ts
import { existsSync, readFileSync } from "node:fs";
import { createHash as createHash2 } from "node:crypto";
function sha256(bytes) {
  return createHash2("sha256").update(bytes).digest("hex");
}
function readTextIfExists(file) {
  try {
    if (!existsSync(file)) return null;
    return readFileSync(file, "utf8");
  } catch {
    return null;
  }
}
function readJsonFile(file) {
  const text = readTextIfExists(file);
  if (text === null) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function makeJsonItem(input) {
  const bytes = Buffer.from(canonicalJson(input.value), "utf8");
  const hash = sha256Hex(bytes);
  return {
    id: input.id,
    category: input.category,
    name: input.name,
    hash,
    blob: { hash, size: bytes.length },
    meta: input.meta,
    bytes,
    json: input.value,
    originPath: input.originPath
  };
}
function makeBlobItem(input) {
  const hash = sha256(input.bytes);
  return {
    id: input.id,
    category: input.category,
    name: input.name,
    hash,
    blob: { hash, size: input.bytes.length },
    meta: input.meta,
    bytes: input.bytes,
    originPath: input.originPath
  };
}
function readPatchRows(file) {
  const text = readTextIfExists(file);
  if (text === null) return { top: [], inserted: [] };
  let parsed;
  try {
    parsed = load(text);
  } catch (error) {
    return { top: [], inserted: [], parseError: error.message };
  }
  const top = [];
  const inserted = [];
  if (!Array.isArray(parsed)) return { top, inserted };
  for (const row of parsed) {
    if (!isRecord(row)) continue;
    if (Array.isArray(row.insert)) {
      for (const inner of row.insert) if (isRecord(inner)) inserted.push(inner);
      if (typeof row.id !== "string") continue;
    }
    if (typeof row.id === "string") top.push(row);
  }
  return { top, inserted };
}
function rowConfig(row) {
  return isRecord(row.config) ? row.config : null;
}
var BLOCKED_SETTING_IDS = /* @__PURE__ */ new Set(["ui-settings-account", "client-remote-connection", "client-connection"]);
function classifyRow(row) {
  const id = typeof row.id === "string" ? row.id : "";
  const name2 = typeof row.name === "string" ? row.name : "";
  const config = rowConfig(row);
  if (BLOCKED_SETTING_IDS.has(id)) return "skip";
  if (!config) return "skip";
  if (isRecord(config) && typeof config.serverName === "string" && typeof config.transport === "string") return "mcp";
  if (name2 === "@deepseek-ai/dsh-mcp-client") return "mcp";
  if (/agent[-_]?preset/i.test(name2) || /^agent[-_]?preset/i.test(id) || id.startsWith("agent-") && id !== "agent-default-model" && !name2.includes("default-model")) {
    if (id !== "agent-default-model") return "agent";
  }
  return "setting";
}
function isMachineBoundCommand(command) {
  if (typeof command !== "string") return false;
  return /\.(exe|cmd|bat|ps1)$/i.test(command.trim()) || /^[a-zA-Z]:[\\/]/.test(command);
}

// src/server/vault.ts
var VaultError = class extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
    this.name = "VaultError";
  }
  code;
};
var SCRYPT_N = 1 << 15;
var SCRYPT_R = 8;
var SCRYPT_P = 1;
var KEY_BYTES = 32;
function encryptVault(plain, passphrase) {
  if (typeof passphrase !== "string" || passphrase.length === 0) throw new VaultError("LOCKED", "passphrase is empty");
  const salt = randomBytes(16);
  const key = scryptSync(passphrase, salt, KEY_BYTES, { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P, maxmem: 256 * 1024 * 1024 });
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(plain), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    v: 1,
    alg: "aes-256-gcm",
    kdf: { name: "scrypt", salt: salt.toString("base64"), N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P },
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
    data: data.toString("base64")
  };
}
function decryptVault(envelope, passphrase) {
  const env = envelope;
  if (!env || typeof env !== "object" || env.v !== 1 || env.alg !== "aes-256-gcm" || !env.kdf || env.kdf.name !== "scrypt" || typeof env.kdf.salt !== "string" || typeof env.iv !== "string" || typeof env.tag !== "string" || typeof env.data !== "string") {
    throw new VaultError("CORRUPT_VAULT", "vault envelope is invalid");
  }
  const N = Number(env.kdf.N);
  const r = Number(env.kdf.r);
  const p = Number(env.kdf.p);
  if (!Number.isInteger(N) || N < 1024 || N > 1 << 20 || r < 1 || r > 32 || p < 1 || p > 16) {
    throw new VaultError("CORRUPT_VAULT", "vault KDF parameters are out of range");
  }
  if (typeof passphrase !== "string" || passphrase.length === 0) throw new VaultError("LOCKED", "passphrase is empty");
  const salt = Buffer.from(env.kdf.salt, "base64");
  const iv = Buffer.from(env.iv, "base64");
  const tag = Buffer.from(env.tag, "base64");
  if (salt.length !== 16 || iv.length !== 12 || tag.length !== 16) throw new VaultError("CORRUPT_VAULT", "vault envelope has invalid field sizes");
  const key = scryptSync(passphrase, salt, KEY_BYTES, { N, r, p, maxmem: 512 * 1024 * 1024 });
  try {
    const decipher = createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(Buffer.from(env.data, "base64")), decipher.final()]);
  } catch {
    throw new VaultError("BAD_PASSPHRASE", "cannot decrypt vault: wrong passphrase or damaged data");
  }
}
var SENSITIVE_KEY = /(secret|token|password|passwd|api[_-]?key|credential|authorization|private[_-]?key)/i;
function hasSensitiveKeys(value, depth = 0) {
  if (depth > 8) return false;
  if (Array.isArray(value)) return value.some((v) => hasSensitiveKeys(v, depth + 1));
  if (!isRecord(value)) return false;
  for (const [key, inner] of Object.entries(value)) {
    if (SENSITIVE_KEY.test(key)) {
      if (typeof inner === "string" ? inner.length > 0 : inner !== null && inner !== void 0 && (!isRecord(inner) || Object.keys(inner).length > 0)) return true;
    }
    if (isRecord(inner) || Array.isArray(inner)) {
      if (hasSensitiveKeys(inner, depth + 1)) return true;
    }
  }
  return false;
}
function collectSecretFiles(pathCtx) {
  const files = [];
  const home = pathCtx.dshHome;
  const credFile = join(home, ".credentials.yaml");
  if (existsSync2(credFile)) {
    try {
      const parsed = load(readFileSync2(credFile, "utf8"));
      if (isRecord(parsed) && isRecord(parsed.records)) {
        const records = {};
        for (const [name2, record] of Object.entries(parsed.records)) {
          if (isRecord(record) && record.kind === "api-key") records[name2] = record;
        }
        if (Object.keys(records).length > 0) {
          const out = { version: parsed.version ?? 1, records };
          files.push({ path: ".credentials.yaml", content: dumpYaml(out) });
        }
      }
    } catch {
    }
  }
  for (const name2 of ["lark-mcp.config.json", ...safeRootConfigNames(home)]) {
    if (files.some((f) => f.path === name2)) continue;
    if (name2 === "dsh-sync-helper.config.json") continue;
    const file = join(home, name2);
    if (!existsSync2(file)) continue;
    try {
      const text = readFileSync2(file, "utf8");
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
      if (name2 === "lark-mcp.config.json" || parsed !== null && hasSensitiveKeys(parsed)) {
        files.push({ path: name2, content: text });
      }
    } catch {
    }
  }
  return files;
}
function safeRootConfigNames(home) {
  try {
    return readdirSync(home, { withFileTypes: true }).filter((d) => d.isFile() && /\.config\.json$/i.test(d.name) && d.name !== "lark-mcp.config.json").map((d) => d.name).sort();
  } catch {
    return [];
  }
}
function dumpYaml(value) {
  return `${JSON.stringify(value, null, 2)}
`;
}
var VAULT_CACHE_FILE = "vault-cache.json";
function vaultPlaintext(files) {
  return Buffer.from(JSON.stringify({ v: 1, kind: "dsh-sync-secrets", files }), "utf8");
}
function readVaultCache(dataDir) {
  try {
    const parsed = JSON.parse(readFileSync2(join(dataDir, VAULT_CACHE_FILE), "utf8"));
    if (parsed && typeof parsed.plainHash === "string" && parsed.envelope && typeof parsed.envelope === "object") return parsed;
  } catch {
  }
  return null;
}
function writeVaultCache(dataDir, plainHash, envelope) {
  try {
    mkdirSync(dataDir, { recursive: true, mode: 448 });
    const temp = join(dataDir, `${VAULT_CACHE_FILE}.${process.pid}.tmp`);
    writeFileSync(temp, JSON.stringify({ plainHash, envelope }), { encoding: "utf8", mode: 384 });
    renameSync(temp, join(dataDir, VAULT_CACHE_FILE));
  } catch {
    try {
      rmSync(join(dataDir, `${VAULT_CACHE_FILE}.${process.pid}.tmp`), { force: true });
    } catch {
    }
  }
}
function scanVault(options) {
  const items = [];
  const issues = [];
  if (!options.enabled) return { items, issues };
  const files = collectSecretFiles(options.pathCtx);
  if (files.length === 0) return { items, issues };
  if (!options.passphrase) {
    issues.push({ category: "credentials", itemId: "credentials:vault", message: "vault is locked: a passphrase is required to encrypt credentials" });
    return { items, issues };
  }
  const plain = vaultPlaintext(files);
  const plainHash = sha256Hex(plain);
  let envelope = null;
  if (options.dataDir) {
    const cached = readVaultCache(options.dataDir);
    if (cached && cached.plainHash === plainHash) {
      try {
        decryptVault(cached.envelope, options.passphrase);
        envelope = cached.envelope;
      } catch {
        envelope = null;
      }
    }
  }
  if (!envelope) {
    envelope = encryptVault(plain, options.passphrase);
    if (options.dataDir) writeVaultCache(options.dataDir, plainHash, envelope);
  }
  items.push(
    makeJsonItem({
      id: "credentials:vault",
      category: "credentials",
      name: "vault",
      meta: { source: "vault", scope: "user", encrypted: true, alg: "aes-256-gcm", kdf: "scrypt", fileCount: files.length, files: files.map((f) => f.path) },
      value: envelope
    })
  );
  return { items, issues };
}
function decryptVaultFiles(envelope, passphrase) {
  const plain = decryptVault(envelope, passphrase);
  let parsed;
  try {
    parsed = JSON.parse(plain.toString("utf8"));
  } catch {
    throw new VaultError("CORRUPT_VAULT", "vault payload is not valid JSON");
  }
  if (!isRecord(parsed) || parsed.v !== 1 || parsed.kind !== "dsh-sync-secrets" || !Array.isArray(parsed.files)) {
    throw new VaultError("CORRUPT_VAULT", "vault payload has an unsupported shape");
  }
  const files = [];
  for (const raw of parsed.files) {
    if (!isRecord(raw) || typeof raw.path !== "string" || typeof raw.content !== "string") throw new VaultError("CORRUPT_VAULT", "vault payload contains an invalid file entry");
    if (raw.path.includes("..") || raw.path.startsWith("/") || raw.path.includes("\\") || raw.path.includes(":")) throw new VaultError("CORRUPT_VAULT", "vault payload contains an unsafe path");
    files.push({ path: raw.path, content: raw.content });
  }
  return files;
}

// src/server/engine.ts
import { randomUUID as randomUUID2 } from "node:crypto";
import { existsSync as existsSync13, readdirSync as readdirSync7 } from "node:fs";
import { homedir as homedir2 } from "node:os";
import { join as join14, resolve as resolve8 } from "node:path";

// src/core/merge.ts
function computePlan(input) {
  const local = input.local;
  const remote = input.remote;
  const base = input.base;
  const firstConnect = input.firstConnect || !base;
  const ignoredSet = new Set(input.ignored ?? []);
  const pendingUnlockSet = new Set(input.pendingUnlock ?? []);
  const resolutions = input.resolutions ?? {};
  const keepLocal = new Set(input.firstConnectKeepLocal ?? []);
  const plan = {
    push: [],
    pull: [],
    removeLocal: [],
    removeRemote: [],
    both: [],
    dropBaseline: [],
    conflicts: [],
    localOnly: [],
    localMissing: [],
    remoteRemoved: [],
    firstConnectCandidates: [],
    inSync: [],
    ignored: [],
    pendingUnlock: [],
    firstConnect
  };
  const ids = /* @__PURE__ */ new Set([...Object.keys(local), ...Object.keys(remote), ...Object.keys(base ?? {})]);
  const sorted = [...ids].sort();
  const conflict = (id, kind, hashes) => {
    const entry = local[id] ?? remote[id];
    return {
      id,
      name: entry?.name ?? id,
      category: entry?.category ?? "setting",
      kind,
      ...hashes,
      ...kind === "first-connect-different" ? { firstConnect: true } : {}
    };
  };
  for (const id of sorted) {
    const l = local[id];
    const r = remote[id];
    const b = base ? base[id] : void 0;
    if (ignoredSet.has(id)) {
      plan.ignored.push(id);
      continue;
    }
    if (pendingUnlockSet.has(id) && r && l?.hash !== r.hash) {
      plan.pendingUnlock.push(id);
      continue;
    }
    if (firstConnect) {
      if (r && !l) {
        plan.pull.push(id);
      } else if (r && l) {
        if (l.hash === r.hash) {
          plan.inSync.push(id);
          continue;
        }
        const choice = resolutions[id] ?? (keepLocal.has(id) ? "local" : void 0);
        if (choice === "local") plan.push.push(id);
        else if (choice === "remote") plan.pull.push(id);
        else if (choice === "both") plan.both.push(id);
        else plan.conflicts.push(conflict(id, "first-connect-different", { localHash: l.hash, remoteHash: r.hash }));
      } else if (l && !r) {
        if (keepLocal.has(id) || resolutions[id] === "local") plan.push.push(id);
        else plan.firstConnectCandidates.push(id);
      }
      continue;
    }
    if (l && r) {
      if (l.hash === r.hash) {
        plan.inSync.push(id);
        continue;
      }
      if (b === void 0) {
        applyConflictResolution(plan, conflict(id, "both-modified", { localHash: l.hash, remoteHash: r.hash }), resolutions[id]);
        continue;
      }
      const localChanged = l.hash !== b;
      const remoteChanged = r.hash !== b;
      if (remoteChanged && !localChanged) {
        plan.pull.push(id);
      } else if (localChanged && !remoteChanged) {
        plan.push.push(id);
      } else if (localChanged && remoteChanged) {
        applyConflictResolution(plan, conflict(id, "both-modified", { localHash: l.hash, remoteHash: r.hash, baseHash: b }), resolutions[id]);
      } else {
        plan.inSync.push(id);
      }
      continue;
    }
    if (l && !r) {
      if (b === void 0) {
        plan.push.push(id);
        continue;
      }
      if (b === l.hash) {
        const choice = resolutions[id];
        if (choice === "local") plan.push.push(id);
        else if (choice === "remove-local") plan.removeLocal.push(id);
        else if (choice === "keep-local-only") plan.dropBaseline.push(id);
        else plan.remoteRemoved.push(id);
        continue;
      }
      applyConflictResolution(
        plan,
        conflict(id, "local-modified-remote-removed", { localHash: l.hash, baseHash: b }),
        resolutions[id]
      );
      continue;
    }
    if (!l && r) {
      if (b === void 0) {
        plan.pull.push(id);
        continue;
      }
      if (b === r.hash) {
        const choice = resolutions[id];
        if (choice === "remote" || choice === "restore") plan.pull.push(id);
        else if (choice === "remove-remote") plan.removeRemote.push(id);
        else plan.localMissing.push(id);
        continue;
      }
      applyConflictResolution(
        plan,
        conflict(id, "local-missing-remote-modified", { remoteHash: r.hash, baseHash: b }),
        resolutions[id]
      );
      continue;
    }
  }
  return plan;
}
function applyConflictResolution(plan, entry, choice) {
  if (!choice) {
    plan.conflicts.push(entry);
    return;
  }
  switch (choice) {
    case "local":
      plan.push.push(entry.id);
      return;
    case "remote":
    case "restore":
      plan.pull.push(entry.id);
      return;
    case "remove-local":
      plan.removeLocal.push(entry.id);
      return;
    case "remove-remote":
      plan.removeRemote.push(entry.id);
      return;
    case "keep-local-only":
      plan.dropBaseline.push(entry.id);
      return;
    case "both":
      if (entry.category === "skill" && entry.kind !== "local-modified-remote-removed") {
        plan.both.push(entry.id);
        return;
      }
      plan.conflicts.push(entry);
      return;
    default:
      plan.conflicts.push(entry);
  }
}
function siblingSkillId(id, localHash) {
  if (!id.startsWith("skill:")) return null;
  const idx = id.lastIndexOf(":");
  if (idx <= "skill:".length) return null;
  const prefix = id.slice(0, idx);
  const name2 = id.slice(idx + 1);
  return `${prefix}:${name2}-local-${localHash.slice(0, 6)}`;
}

// src/core/types.ts
var FORMAT_VERSION = 1;
var SYNC_CATEGORIES = [
  "plugins",
  "skills",
  "skillState",
  "mcp",
  "agents",
  "settings",
  "memory",
  "pluginData",
  "credentials"
];
var DEFAULT_ON_CATEGORIES = [
  "plugins",
  "skills",
  "skillState",
  "mcp",
  "agents",
  "settings"
];
function defaultSettings() {
  const categories = {};
  for (const category of SYNC_CATEGORIES) categories[category] = DEFAULT_ON_CATEGORIES.includes(category);
  return {
    destination: null,
    profiles: [],
    categories,
    workspaceRoots: [],
    autoSync: {
      enabled: false,
      everyMinutes: 30,
      dailyTimes: [],
      onStartup: true,
      onExit: true,
      autoApplyLowRisk: true
    },
    offline: { folderEmbed: true, gitEmbed: false },
    credentials: { enabled: false },
    language: "auto"
  };
}
function defaultState(deviceId, deviceName, now) {
  return {
    format: FORMAT_VERSION,
    deviceId,
    deviceName,
    createdAt: now,
    settings: defaultSettings(),
    prefs: {},
    history: []
  };
}
function summarizePlan(plan) {
  return {
    push: plan.push.length,
    pull: plan.pull.length,
    conflicts: plan.conflicts.length,
    localMissing: plan.localMissing.length,
    remoteRemoved: plan.remoteRemoved.length,
    firstConnectCandidates: plan.firstConnectCandidates.length,
    inSync: plan.inSync.length
  };
}

// src/server/apply/apply.ts
import { randomBytes as randomBytes2 } from "node:crypto";
import { existsSync as existsSync6, mkdirSync as mkdirSync3, renameSync as renameSync2, rmSync as rmSync2, writeFileSync as writeFileSync3 } from "node:fs";
import { dirname as dirname2, join as join6, resolve as resolve4 } from "node:path";

// src/core/tar.ts
import { gunzipSync, gzipSync } from "node:zlib";
import { chmodSync, existsSync as existsSync3, lstatSync, mkdirSync as mkdirSync2, readdirSync as readdirSync2, readFileSync as readFileSync3, writeFileSync as writeFileSync2 } from "node:fs";
import { dirname, join as join2, relative, resolve, sep } from "node:path";
var BLOCK = 512;
var TarError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "TarError";
  }
};
function normalizeTarPath(input) {
  if (typeof input !== "string" || input.length === 0) throw new TarError("empty archive path");
  if (input.includes("\0")) throw new TarError("archive path contains NUL");
  const replaced = input.replace(/\\/g, "/");
  if (replaced.startsWith("/") || /^[a-zA-Z]:/.test(replaced)) throw new TarError(`absolute archive path rejected: ${input}`);
  const parts = [];
  for (const part of replaced.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") throw new TarError(`path traversal rejected: ${input}`);
    parts.push(part);
  }
  if (parts.length === 0) throw new TarError(`archive path resolves to root: ${input}`);
  return parts.join("/");
}
function writeOctal(buf, offset, length, value) {
  const text = Math.max(0, Math.floor(value)).toString(8).padStart(length - 1, "0").slice(-(length - 1));
  buf.write(text, offset, length - 1, "ascii");
  buf[offset + length - 1] = 0;
}
function readString(buf, offset, length) {
  const slice = buf.subarray(offset, offset + length);
  const end = slice.indexOf(0);
  return slice.subarray(0, end === -1 ? slice.length : end).toString("utf8");
}
function readOctal(buf, offset, length) {
  const text = readString(buf, offset, length).trim();
  if (text === "") return 0;
  if (!/^[0-7]+$/.test(text)) {
    if (buf[offset] & 128) {
      let value = 0;
      for (let i = 1; i < length; i++) value = value * 256 + buf[offset + i];
      return value;
    }
    throw new TarError(`invalid octal field: ${text}`);
  }
  return parseInt(text, 8);
}
function buildHeader(name2, prefix, size, mode, mtime, typeflag) {
  const header = Buffer.alloc(BLOCK, 0);
  header.write(name2, 0, 100, "utf8");
  writeOctal(header, 100, 8, mode);
  writeOctal(header, 108, 8, 0);
  writeOctal(header, 116, 8, 0);
  writeOctal(header, 124, 12, size);
  writeOctal(header, 136, 12, Math.floor(mtime));
  header.fill(32, 148, 156);
  header.write(typeflag, 156, 1, "ascii");
  header.write("ustar\0", 257, 6, "binary");
  header.write("00", 263, 2, "ascii");
  header.write(prefix, 345, 155, "utf8");
  let sum = 0;
  for (let i = 0; i < BLOCK; i++) sum += header[i];
  const chk = sum.toString(8).padStart(6, "0");
  header.write(chk, 148, 6, "ascii");
  header[154] = 0;
  header[155] = 32;
  return header;
}
function padSize(size) {
  return Math.ceil(size / BLOCK) * BLOCK;
}
function paxRecord(key, value) {
  const body = ` ${key}=${value}
`;
  const bodyBytes = Buffer.byteLength(body, "utf8");
  let total = bodyBytes + String(bodyBytes).length;
  while (String(total).length + bodyBytes !== total) total = String(total).length + bodyBytes;
  return `${total}${body}`;
}
function splitUstarPath(path) {
  if (Buffer.byteLength(path, "utf8") <= 100) return { name: path, prefix: "" };
  for (let i = path.length - 1; i > 0; i--) {
    if (path[i] !== "/") continue;
    const prefix = path.slice(0, i);
    const name2 = path.slice(i + 1);
    if (Buffer.byteLength(prefix, "utf8") <= 155 && Buffer.byteLength(name2, "utf8") <= 100) return { name: name2, prefix };
  }
  return null;
}
function createTar(entries, options = {}) {
  const chunks = [];
  const seen = /* @__PURE__ */ new Set();
  const normalized = [];
  const addParents = (path, mtime) => {
    const parts = path.split("/");
    for (let i = 1; i < parts.length; i++) {
      const dir = parts.slice(0, i).join("/");
      if (seen.has(dir)) continue;
      seen.add(dir);
      normalized.push({ path: dir, type: "dir", mode: 493, mtime });
    }
  };
  for (const entry of entries) {
    const path = normalizeTarPath(entry.path);
    const mtime = entry.mtime ?? options.mtime ?? Math.floor(Date.now() / 1e3);
    addParents(path, mtime);
    if (seen.has(path)) {
      const idx = normalized.findIndex((e) => e.path === path);
      if (idx >= 0) normalized.splice(idx, 1);
    }
    seen.add(path);
    normalized.push({ ...entry, path, mtime });
  }
  for (const entry of normalized) {
    const isDir = entry.type === "dir";
    const data = isDir ? Buffer.alloc(0) : entry.data ?? Buffer.alloc(0);
    if (!isDir && data.length > 8589934591) throw new TarError(`file too large for tar: ${entry.path}`);
    const mode = entry.mode ?? (isDir ? 493 : 420);
    const path = entry.path;
    const nonAscii = /[^\x20-\x7e]/.test(path);
    const split = nonAscii ? null : splitUstarPath(path);
    if (!split || nonAscii) {
      const pax = Buffer.from(paxRecord("path", path), "utf8");
      chunks.push(buildHeader("PaxHeaders/", "", pax.length, 420, entry.mtime ?? 0, "x"));
      chunks.push(pax);
      const padding = padSize(pax.length) - pax.length;
      if (padding > 0) chunks.push(Buffer.alloc(padding, 0));
      chunks.push(buildHeader(path.slice(-100), "", data.length, mode, entry.mtime ?? 0, isDir ? "5" : "0"));
    } else {
      chunks.push(buildHeader(split.name, split.prefix, data.length, mode, entry.mtime ?? 0, isDir ? "5" : "0"));
    }
    if (!isDir && data.length > 0) {
      chunks.push(data);
      const padding = padSize(data.length) - data.length;
      if (padding > 0) chunks.push(Buffer.alloc(padding, 0));
    }
  }
  chunks.push(Buffer.alloc(BLOCK * 2, 0));
  return Buffer.concat(chunks);
}
function parseTar(buffer, options = {}) {
  const maxEntries = options.maxEntries ?? 2e4;
  const maxTotalSize = options.maxTotalSize ?? 512 * 1024 * 1024;
  if (!Buffer.isBuffer(buffer)) throw new TarError("tar input must be a Buffer");
  const out = [];
  let offset = 0;
  let nextPaxPath = null;
  let totalSize = 0;
  let zeroBlocks = 0;
  while (offset + BLOCK <= buffer.length) {
    const header = buffer.subarray(offset, offset + BLOCK);
    offset += BLOCK;
    if (header.every((byte) => byte === 0)) {
      zeroBlocks++;
      if (zeroBlocks >= 2) break;
      continue;
    }
    zeroBlocks = 0;
    const storedChecksum = readOctal(header, 148, 8);
    let sum = 0;
    for (let i = 0; i < BLOCK; i++) sum += i >= 148 && i < 156 ? 32 : header[i];
    if (sum !== storedChecksum) throw new TarError(`tar header checksum mismatch at offset ${offset - BLOCK}`);
    const typeflag = String.fromCharCode(header[156] || 48);
    const size = readOctal(header, 124, 12);
    if (!Number.isSafeInteger(size) || size < 0) throw new TarError("invalid tar entry size");
    if (offset + size > buffer.length) throw new TarError("truncated tar archive");
    const data = buffer.subarray(offset, offset + size);
    offset += padSize(size);
    const mode = readOctal(header, 100, 8);
    const mtime = readOctal(header, 136, 12);
    if (typeflag === "x" || typeflag === "g") {
      const pax = data.toString("utf8");
      if (typeflag === "x") {
        const match = /(?:^|\n)\d+ path=([^\n]*)\n/.exec(pax);
        if (match) nextPaxPath = match[1];
      }
      continue;
    }
    if (typeflag === "L") {
      nextPaxPath = data.toString("utf8").replace(/\0+$/, "");
      continue;
    }
    if (typeflag === "K") continue;
    if (typeflag !== "0" && typeflag !== "\0" && typeflag !== "5") {
      throw new TarError(`unsupported tar entry type "${typeflag}" (symlinks and special files are rejected)`);
    }
    const name2 = readString(header, 0, 100);
    const prefix = readString(header, 345, 155);
    const rawPath = nextPaxPath ?? (prefix ? `${prefix}/${name2}` : name2);
    nextPaxPath = null;
    const path = normalizeTarPath(rawPath.replace(/\/+$/, ""));
    const type2 = typeflag === "5" ? "dir" : "file";
    if (type2 === "file") {
      totalSize += data.length;
      if (totalSize > maxTotalSize) throw new TarError(`tar archive exceeds size limit (${maxTotalSize} bytes)`);
    }
    if (out.length >= maxEntries) throw new TarError(`tar archive exceeds entry limit (${maxEntries})`);
    out.push({ path, type: type2, mode: mode & 511, mtime, data: type2 === "file" ? Buffer.from(data) : Buffer.alloc(0) });
  }
  return out;
}
function packTarGz(entries, options = {}) {
  const tar = createTar(entries, { mtime: options.mtime });
  return options.level === void 0 ? gzipSync(tar) : gzipSync(tar, { level: options.level });
}
function unpackTarGz(buffer, options = {}) {
  let tar;
  try {
    tar = gunzipSync(buffer, { maxOutputLength: options.maxTotalSize ? options.maxTotalSize + 16 * 1024 * 1024 : void 0 });
  } catch (error) {
    throw new TarError(`cannot decompress archive: ${error.message}`);
  }
  return parseTar(tar, options);
}
function collectDirectoryEntries(dir, base, options = {}) {
  const entries = [];
  const root = resolve(dir);
  const walk = (current) => {
    let names;
    try {
      names = readdirSync2(current);
    } catch (error) {
      options.onSkip?.(relative(root, current).replace(/\\/g, "/") || ".", error.message);
      return;
    }
    for (const name2 of names.sort()) {
      const abs = join2(current, name2);
      const rel = relative(root, abs).replace(/\\/g, "/");
      if (options.exclude?.(rel, name2)) continue;
      let stat;
      try {
        stat = lstatSync(abs);
      } catch (error) {
        options.onSkip?.(rel, error.message);
        continue;
      }
      if (stat.isSymbolicLink()) {
        options.onSkip?.(rel, "symlink skipped");
        continue;
      }
      if (stat.isDirectory()) {
        entries.push({ path: `${base}/${rel}`, type: "dir", mode: 493, mtime: 0 });
        walk(abs);
      } else if (stat.isFile()) {
        if (stat.size > 128 * 1024 * 1024) {
          options.onSkip?.(rel, "file larger than 128 MB skipped");
          continue;
        }
        entries.push({
          path: `${base}/${rel}`,
          type: "file",
          data: readFileSync3(abs),
          mode: stat.mode & 73 ? 493 : 420,
          mtime: 0
        });
      } else {
        options.onSkip?.(rel, "special file skipped");
      }
    }
  };
  walk(root);
  return entries;
}
function extractTarToDir(entries, destDir) {
  const root = resolve(destDir);
  if (!existsSync3(root)) mkdirSync2(root, { recursive: true });
  for (const entry of entries) {
    const path = normalizeTarPath(entry.path);
    const target = resolve(root, ...path.split("/"));
    const rel = relative(root, target);
    if (rel === "" || rel.startsWith("..") || rel.includes(`..${sep}`) || /^[a-zA-Z]:/.test(rel)) {
      throw new TarError(`refusing to extract outside destination: ${entry.path}`);
    }
    if (entry.type === "dir") {
      mkdirSync2(target, { recursive: true });
      continue;
    }
    mkdirSync2(dirname(target), { recursive: true });
    writeFileSync2(target, entry.data);
    if (process.platform !== "win32") {
      try {
        chmodSync(target, entry.mode & 511 || 420);
      } catch {
      }
    }
  }
}

// src/server/paths.ts
import { homedir } from "node:os";
import { join as join3, resolve as resolve2 } from "node:path";
function resolveDshHome(env = process.env) {
  const explicit = env.DSH_HOME?.trim();
  return resolve2(explicit && explicit.length > 0 ? explicit : join3(homedir(), ".dsh"));
}
function resolvePathContext(env = process.env) {
  const home = env.HOME?.trim() || env.USERPROFILE?.trim() || homedir();
  return { dshHome: resolveDshHome(env), home: resolve2(home) };
}
function profilesDir(ctx) {
  return join3(ctx.dshHome, "profiles");
}
function profileDir(ctx, profile) {
  return join3(profilesDir(ctx), profile);
}
function toPortablePath(value, ctx) {
  if (typeof value !== "string" || value.length === 0) return value;
  let out = value;
  const variants = [
    { path: ctx.dshHome, token: "$DSH_HOME" },
    { path: ctx.home, token: "$HOME" }
  ];
  for (const { path: abs, token } of variants) {
    for (const form of pathVariants(abs)) {
      if (form.length < 2) continue;
      if (out.includes(form)) out = out.split(form).join(token);
    }
  }
  return out.replace(/\\+/g, "/");
}
function fromPortablePath(value, ctx) {
  if (typeof value !== "string" || value.length === 0) return value;
  let out = value;
  let changed = false;
  const replace = (input, name2, replacement) => {
    const next = replaceToken(input, name2, replacement);
    if (next !== input) changed = true;
    return next;
  };
  out = replace(out, "DSH_HOME", ctx.dshHome);
  out = replace(out, "HOME", ctx.home);
  if (out === "~") {
    out = ctx.home;
    changed = true;
  } else if (out.startsWith("~/") || out.startsWith("~\\")) {
    out = join3(ctx.home, out.slice(2));
    changed = true;
  }
  if (!changed) return out;
  return process.platform === "win32" ? out.replace(/\//g, "\\") : out.replace(/\\/g, "/");
}
function replaceToken(value, name2, replacement) {
  const patterns = [`\${${name2}}`, `$${name2}`];
  let out = value;
  for (const token of patterns) {
    if (!out.includes(token)) continue;
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`${escaped}(?![A-Za-z0-9_])`, "g"), () => replacement);
  }
  return out;
}
function pathVariants(abs) {
  const forward = abs.replace(/\\/g, "/");
  const back = abs.replace(/\//g, "\\");
  const escapedForward = forward.replace(/\\/g, "\\\\");
  const escapedBack = back.replace(/\\/g, "\\\\");
  return [.../* @__PURE__ */ new Set([abs, forward, back, escapedForward, escapedBack])].filter(Boolean);
}
function mapStringsDeep(value, fn) {
  if (typeof value === "string") return fn(value);
  if (Array.isArray(value)) return value.map((entry) => mapStringsDeep(entry, fn));
  if (value !== null && typeof value === "object") {
    const out = {};
    for (const [key, entry] of Object.entries(value)) out[key] = mapStringsDeep(entry, fn);
    return out;
  }
  return value;
}

// src/server/scan/skills.ts
import { existsSync as existsSync4, readdirSync as readdirSync3, statSync } from "node:fs";
import { join as join4, resolve as resolve3 } from "node:path";
function skillDescription(skillDir) {
  const text = readTextIfExists(join4(skillDir, "SKILL.md"));
  return text ? skillDescriptionFromText(text) : void 0;
}
function listSkillDirs(root) {
  if (!existsSync4(root)) return [];
  try {
    return readdirSync3(root, { withFileTypes: true }).filter((d) => !d.name.startsWith(".") && (d.isDirectory() || d.isSymbolicLink())).filter((d) => {
      try {
        return statSync(join4(root, d.name, "SKILL.md")).isFile();
      } catch {
        return false;
      }
    }).map((d) => d.name).sort();
  } catch {
    return [];
  }
}
function scanSkills(options) {
  const items = [];
  const issues = [];
  const userRoot = join4(options.pathCtx.dshHome, "skills");
  for (const name2 of listSkillDirs(userRoot)) {
    const dir = join4(userRoot, name2);
    try {
      const entries = collectDirectoryEntries(dir, SKILL_TAR_BASE, {
        exclude: (_rel, n) => n === "node_modules" || n === ".git" || n === ".DS_Store" || n === "Thumbs.db"
      });
      const bytes = packTarGz(entries, { level: 6 });
      items.push(
        makeBlobItem({
          id: `skill:user:${name2}`,
          category: "skill",
          name: name2,
          meta: { scope: "user", skillScope: "user", description: skillDescription(dir), platform: process.platform },
          bytes,
          originPath: dir
        })
      );
    } catch (error) {
      issues.push({ category: "skills", itemId: `skill:user:${name2}`, message: error.message });
    }
  }
  for (const rootRaw of options.workspaceRoots) {
    const root = resolve3(rootRaw);
    const skillRoot = join4(root, ".dsh", "skills");
    if (!existsSync4(skillRoot)) continue;
    const portableRoot = toPortablePath(root, options.pathCtx);
    const key = shortHash(portableRoot, 8);
    for (const name2 of listSkillDirs(skillRoot)) {
      const dir = join4(skillRoot, name2);
      try {
        const entries = collectDirectoryEntries(dir, SKILL_TAR_BASE, {
          exclude: (_rel, n) => n === "node_modules" || n === ".git" || n === ".DS_Store" || n === "Thumbs.db"
        });
        const bytes = packTarGz(entries, { level: 6 });
        items.push(
          makeBlobItem({
            id: `skill:workspace:${key}:${name2}`,
            category: "skill",
            name: name2,
            meta: { scope: "workspace", skillScope: "workspace", workspaceRoot: portableRoot, description: skillDescription(dir), platform: process.platform },
            bytes,
            originPath: dir
          })
        );
      } catch (error) {
        issues.push({ category: "skills", itemId: `skill:workspace:${key}:${name2}`, message: error.message });
      }
    }
  }
  items.sort((a, b) => a.id.localeCompare(b.id));
  return { items, issues };
}
var SKILL_TAR_BASE = "skill";
var SKILL_HUB_FILE = "dsh-skill-hub.json";
function sourceIdentity(source) {
  return `${typeof source.repo === "string" ? source.repo : ""}@${typeof source.ref === "string" ? source.ref : ""}`;
}
function collectSkillDefinitions(hub, name2) {
  const tags = [];
  const sources = [];
  if (Array.isArray(hub.tags)) {
    for (const tag of hub.tags) {
      if (isRecord(tag) && typeof tag.name === "string" && Array.isArray(tag.skillNames) && tag.skillNames.includes(name2)) {
        tags.push(JSON.parse(JSON.stringify(tag)));
      }
    }
  }
  if (Array.isArray(hub.sources)) {
    for (const source of hub.sources) {
      if (isRecord(source) && typeof source.repo === "string" && Array.isArray(source.skills) && source.skills.includes(name2)) {
        sources.push(JSON.parse(JSON.stringify(source)));
      }
    }
  }
  return { tags, sources };
}
function hubSkillState(hub) {
  const map2 = /* @__PURE__ */ new Map();
  if (!isRecord(hub)) return map2;
  const ensure = (name2) => {
    let entry = map2.get(name2);
    if (!entry) {
      entry = { disabled: false, tags: [], sources: [] };
      map2.set(name2, entry);
    }
    return entry;
  };
  if (Array.isArray(hub.disabled)) {
    for (const raw of hub.disabled) {
      if (!isRecord(raw) || typeof raw.name !== "string" || !raw.name) continue;
      const entry = ensure(raw.name);
      entry.disabled = true;
      if (typeof raw.disabledAt === "number") entry.disabledAt = raw.disabledAt;
    }
  }
  if (Array.isArray(hub.tags)) {
    for (const tag of hub.tags) {
      if (!isRecord(tag) || typeof tag.name !== "string" || !Array.isArray(tag.skillNames)) continue;
      for (const name2 of tag.skillNames) {
        if (typeof name2 === "string" && name2) ensure(name2).tags.push(tag.name);
      }
    }
  }
  if (Array.isArray(hub.sources)) {
    for (const source of hub.sources) {
      if (!isRecord(source) || typeof source.repo !== "string" || !Array.isArray(source.skills)) continue;
      const id = `${source.repo}@${typeof source.ref === "string" ? source.ref : ""}`;
      for (const name2 of source.skills) {
        if (typeof name2 === "string" && name2) ensure(name2).sources.push(id);
      }
    }
  }
  for (const entry of map2.values()) {
    entry.tags = [...new Set(entry.tags)].sort();
    entry.sources = [...new Set(entry.sources)].sort();
  }
  return map2;
}
function scanSkillState(options) {
  const items = [];
  const issues = [];
  const file = join4(options.pathCtx.dshHome, SKILL_HUB_FILE);
  if (!existsSync4(file)) return { items, issues };
  const hub = readJsonFile(file);
  if (!isRecord(hub)) {
    issues.push({ category: "skillState", message: "dsh-skill-hub.json is unreadable; skill enable state was skipped" });
    return { items, issues };
  }
  const states = hubSkillState(hub);
  const userRoot = join4(options.pathCtx.dshHome, "skills");
  for (const name2 of listSkillDirs(userRoot)) {
    if (!states.has(name2)) states.set(name2, { disabled: false, tags: [], sources: [] });
  }
  for (const name2 of [...states.keys()].sort()) {
    const state = states.get(name2);
    const value = {
      kind: "skillState",
      name: name2,
      disabled: state.disabled,
      tags: state.tags,
      sources: state.sources
    };
    if (state.disabled && state.disabledAt !== void 0) value.disabledAt = state.disabledAt;
    const definitions = collectSkillDefinitions(hub, name2);
    if (definitions.tags.length > 0 || definitions.sources.length > 0) value.definitions = definitions;
    items.push(
      makeJsonItem({
        id: `skillstate:${name2}`,
        category: "skillState",
        name: name2,
        meta: { source: "skill-hub", scope: "user", disabled: state.disabled },
        value,
        originPath: file
      })
    );
  }
  return { items, issues };
}
function localSkillPath(pathCtx, name2) {
  const dir = join4(pathCtx.dshHome, "skills", name2);
  return {
    path: join4(dir, "SKILL.md"),
    root: "user-dsh",
    description: skillDescription(dir) ?? ""
  };
}
function skillDescriptionFromText(text) {
  if (!text.startsWith("---")) return void 0;
  const end = text.indexOf("\n---", 3);
  const front = end === -1 ? text.slice(0, 2e3) : text.slice(0, end);
  const match = /^description:\s*(.+)$/m.exec(front);
  if (!match) return void 0;
  const raw = match[1].trim().replace(/^["']|["']$/g, "");
  return raw.length > 160 ? `${raw.slice(0, 157)}\u2026` : raw;
}

// src/server/apply/cli.ts
import { spawn } from "node:child_process";
import { existsSync as existsSync5 } from "node:fs";
import { join as join5 } from "node:path";
function resolveDshCli(env = process.env) {
  const override = env.DSH_SYNC_DSH_BIN?.trim();
  if (override && existsSync5(override)) {
    return { runner: makeRunner(override), source: "DSH_SYNC_DSH_BIN" };
  }
  const resources = process.resourcesPath;
  if (resources) {
    const candidate = join5(resources, "runtime", "cli", "bin", process.platform === "win32" ? "dsh.cmd" : "dsh");
    if (existsSync5(candidate)) return { runner: makeRunner(candidate), source: "resources" };
  }
  const installDir = env.DSH_INSTALL_DIR?.trim();
  if (installDir) {
    for (const rel of [
      ["runtime", "cli", "bin", process.platform === "win32" ? "dsh.cmd" : "dsh"],
      ["resources", "runtime", "cli", "bin", process.platform === "win32" ? "dsh.cmd" : "dsh"]
    ]) {
      const candidate = join5(installDir, ...rel);
      if (existsSync5(candidate)) return { runner: makeRunner(candidate), source: "DSH_INSTALL_DIR" };
    }
  }
  return { runner: makeRunner(process.platform === "win32" ? "dsh.cmd" : "dsh"), source: "PATH" };
}
function makeRunner(bin) {
  return (args, options = {}) => new Promise((resolvePromise) => {
    const timeoutMs = options.timeoutMs ?? 3e5;
    const isWindowsScript = process.platform === "win32" && /\.(cmd|bat)$/i.test(bin);
    const child = isWindowsScript ? spawn(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", [quoteWin(bin), ...args.map(quoteWin)].join(" ")], { windowsHide: true, env: process.env }) : spawn(bin, args, { windowsHide: true, env: process.env });
    let stdout = "";
    let stderr = "";
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolvePromise(result);
    };
    const timer = setTimeout(() => {
      try {
        child.kill();
      } catch {
      }
      finish({ code: 124, stdout, stderr: `${stderr}
command timed out after ${timeoutMs} ms` });
    }, timeoutMs);
    child.stdout?.on("data", (chunk) => {
      if (stdout.length < 2e5) stdout += chunk.toString("utf8");
    });
    child.stderr?.on("data", (chunk) => {
      if (stderr.length < 2e5) stderr += chunk.toString("utf8");
    });
    child.on("error", (error) => finish({ code: 127, stdout, stderr: `${stderr}
${error.message}` }));
    child.on("close", (code) => finish({ code: code ?? 1, stdout, stderr }));
  });
}
function quoteWin(value) {
  if (!/[\s"&|<>^()]/.test(value)) return value;
  return `"${value.replace(/"/g, '\\"')}"`;
}
function tail(text, length = 400) {
  const trimmed = text.trim();
  return trimmed.length > length ? `\u2026${trimmed.slice(trimmed.length - length)}` : trimmed;
}

// src/server/apply/apply.ts
var TAR_LIMITS = { maxEntries: 6e4, maxTotalSize: 1024 * 1024 * 1024 };
function makeStaging(parent) {
  mkdirSync3(parent, { recursive: true });
  const staging = join6(parent, `.dsh-sync-tmp-${process.pid}-${randomBytes2(4).toString("hex")}`);
  mkdirSync3(staging, { recursive: true });
  return staging;
}
function replaceDirectory(bytes, targetDir, baseName) {
  let entries;
  try {
    entries = unpackTarGz(bytes, TAR_LIMITS);
  } catch (error) {
    throw new Error(`archive is invalid: ${error.message}`);
  }
  if (entries.length === 0) throw new Error("archive is empty");
  if (!entries.some((e) => e.path === `${baseName}/` || e.path === baseName || e.path.startsWith(`${baseName}/`))) {
    throw new Error(`archive does not contain the expected folder "${baseName}"`);
  }
  const parent = dirname2(targetDir);
  mkdirSync3(parent, { recursive: true });
  const staging = makeStaging(parent);
  const backup = join6(parent, `.dsh-sync-old-${process.pid}-${randomBytes2(4).toString("hex")}`);
  let movedOld = false;
  try {
    extractTarToDir(entries, staging);
    const staged = join6(staging, baseName);
    if (!existsSync6(staged)) throw new Error(`archive is missing "${baseName}"`);
    if (existsSync6(targetDir)) {
      renameSync2(targetDir, backup);
      movedOld = true;
    }
    renameSync2(staged, targetDir);
    if (movedOld) rmSync2(backup, { recursive: true, force: true });
  } catch (error) {
    if (movedOld && !existsSync6(targetDir) && existsSync6(backup)) {
      try {
        renameSync2(backup, targetDir);
      } catch {
      }
    }
    throw error;
  } finally {
    rmSync2(staging, { recursive: true, force: true });
  }
}
function portableRootKey(portableRoot) {
  return shortHash(portableRoot, 8);
}
function resolveWorkspaceSkillRoot(opts, meta) {
  const portable = typeof meta.workspaceRoot === "string" ? meta.workspaceRoot : null;
  if (!portable) return null;
  const key = portableRootKey(portable);
  for (const rootRaw of opts.workspaceRoots) {
    const root = resolve4(rootRaw);
    if (portableRootKey(toPortablePath(root, opts.pathCtx)) === key) return root;
  }
  return null;
}
function parseJsonBytes(bytes, what) {
  try {
    return JSON.parse(bytes.toString("utf8"));
  } catch (error) {
    throw new Error(`${what} payload is not valid JSON: ${error.message}`);
  }
}
function extractPlugin(descriptor, tarball, opts) {
  if (descriptor.source === "npm" || descriptor.source === "git") {
    if (!descriptor.spec) return { ok: false, reason: "invalid-plugin-descriptor", hint: "the plugin item has no install spec" };
    return { ok: true, spec: descriptor.spec };
  }
  if (!tarball) return { ok: false, reason: "missing-tarball", hint: "the embedded plugin tarball is missing from the sync space" };
  if (descriptor.builtFor && descriptor.builtFor !== `${process.platform}-${process.arch}`) {
  }
  const safeName = descriptor.name.replace(/[^A-Za-z0-9._-]+/g, "_");
  const parent = join6(opts.dataDir, "plugins", descriptor.profile, `${safeName}-${shortHash(descriptor.tarball?.hash ?? "", 10)}`);
  const pluginDir = join6(parent, descriptor.name);
  if (!existsSync6(join6(pluginDir, "package.json"))) {
    try {
      const entries = unpackTarGz(tarball, TAR_LIMITS);
      if (!entries.some((e) => e.path === `${descriptor.name}/package.json`)) return { ok: false, reason: "invalid-plugin-tarball", hint: "the embedded plugin archive has no package.json" };
      mkdirSync3(parent, { recursive: true });
      extractTarToDir(entries, parent);
    } catch (error) {
      return { ok: false, reason: "invalid-plugin-tarball", hint: error.message };
    }
  }
  return { ok: true, spec: `file:${pluginDir.replace(/\\/g, "/")}` };
}
async function applyPulledItem(item, bytes, aux, opts) {
  const now = opts.now ?? (() => /* @__PURE__ */ new Date());
  try {
    switch (item.category) {
      case "skill": {
        if (item.id.startsWith("skill:user:")) {
          const target = join6(opts.pathCtx.dshHome, "skills", item.name);
          replaceDirectory(bytes, target, SKILL_TAR_BASE);
          return { status: "applied" };
        }
        if (item.id.startsWith("skill:workspace:")) {
          const root = resolveWorkspaceSkillRoot(opts, item.meta);
          if (!root) {
            return { status: "manual", reason: "workspace-missing", hint: `Add the workspace folder for "${String(item.meta.workspaceRoot ?? "")}" in Sync Helper settings, then sync again.` };
          }
          const target = join6(root, ".dsh", "skills", item.name);
          replaceDirectory(bytes, target, SKILL_TAR_BASE);
          return { status: "applied" };
        }
        return { status: "manual", reason: "unknown-skill-scope" };
      }
      case "skillState": {
        const value = parseJsonBytes(bytes, "skill state");
        if (!isRecord(value) || typeof value.name !== "string") return { status: "error", message: "skill state payload is invalid" };
        return applySkillState(value, opts);
      }
      case "mcp":
      case "agent":
      case "setting": {
        const value = parseJsonBytes(bytes, "profile row");
        if (!isRecord(value) || typeof value.rowId !== "string" || !isRecord(value.config)) return { status: "error", message: "profile row payload is invalid" };
        const profile = typeof value.profile === "string" ? value.profile : item.meta.source;
        if (!profile || !opts.profiles.includes(profile)) {
          return { status: "manual", reason: "profile-missing", hint: `Profile "${profile ?? ""}" does not exist on this computer yet. Create it (or sync it from the other computer) and sync again.` };
        }
        const ported = mapFromPortable(value.config, opts.pathCtx);
        await opts.rowEditor.upsert({
          rowId: value.rowId,
          rowName: typeof value.rowName === "string" ? value.rowName : null,
          profile,
          config: ported,
          disabled: value.disabled === true
        });
        return { status: "applied" };
      }
      case "plugin": {
        const descriptor = parseJsonBytes(bytes, "plugin descriptor");
        if (!isRecord(descriptor) || typeof descriptor.name !== "string" || typeof descriptor.profile !== "string") return { status: "error", message: "plugin descriptor is invalid" };
        if (!opts.profiles.includes(descriptor.profile)) {
          return { status: "manual", reason: "profile-missing", hint: `Profile "${descriptor.profile}" does not exist on this computer yet.` };
        }
        const extracted = extractPlugin(descriptor, descriptor.tarball ? aux[descriptor.tarball.hash] : void 0, opts);
        if (!extracted.ok) return { status: "manual", reason: extracted.reason, hint: extracted.hint };
        if (!opts.cli) {
          return { status: "manual", reason: "cli-missing", hint: `Install it manually: dsh plugin --profile ${descriptor.profile} add ${extracted.spec}` };
        }
        const result = await opts.cli.runner(["plugin", "--profile", descriptor.profile, "add", extracted.spec]);
        if (result.code !== 0) {
          return { status: "manual", reason: "plugin-install-failed", hint: `${extracted.spec}: ${tail(result.stderr || result.stdout)}` };
        }
        return { status: "applied" };
      }
      case "data": {
        if (item.meta.source === "memory" || item.id === "memory:user") {
          replaceDirectory(bytes, join6(opts.pathCtx.dshHome, "memory"), "memory");
          return { status: "applied" };
        }
        if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(item.name)) return { status: "error", message: "plugin data folder name is unsafe" };
        replaceDirectory(bytes, join6(opts.pathCtx.dshHome, "data", item.name), item.name);
        return { status: "applied" };
      }
      case "credentials": {
        if (!opts.passphrase) return { status: "manual", reason: "vault-locked", hint: "Enter the vault passphrase, then sync again." };
        const envelope = parseJsonBytes(bytes, "vault");
        const files = decryptVaultFiles(envelope, opts.passphrase);
        for (const file of files) {
          const target = join6(opts.pathCtx.dshHome, ...file.path.split("/"));
          mkdirSync3(dirname2(target), { recursive: true });
          const temp = `${target}.${process.pid}.${randomBytes2(4).toString("hex")}.tmp`;
          writeFileSync3(temp, file.content, { encoding: "utf8", mode: 384 });
          renameSync2(temp, target);
        }
        try {
          writeVaultCache(opts.dataDir, sha256Hex(vaultPlaintext(files)), envelope);
        } catch {
        }
        return { status: "applied" };
      }
      default:
        return { status: "manual", reason: "unsupported-category" };
    }
  } catch (error) {
    return { status: "error", message: error.message };
  }
  void now;
}
function mapFromPortable(value, ctx) {
  const walk = (input) => {
    if (typeof input === "string") return fromPortablePath(input, ctx);
    if (Array.isArray(input)) return input.map(walk);
    if (isRecord(input)) {
      const out = {};
      for (const [k, v] of Object.entries(input)) out[k] = walk(v);
      return out;
    }
    return input;
  };
  const mapped = walk(value);
  return isRecord(mapped) ? mapped : {};
}
function applySkillState(value, opts) {
  const name2 = value.name;
  const file = join6(opts.pathCtx.dshHome, SKILL_HUB_FILE);
  let hub;
  if (existsSync6(file)) {
    const parsed = readJsonFile(file);
    if (!isRecord(parsed)) return { status: "manual", reason: "sidecar-unreadable", hint: "dsh-skill-hub.json exists but cannot be parsed; fix it and sync again." };
    hub = parsed;
  } else {
    hub = { version: 4, disabled: [], config: {}, tags: [], sources: [], invocationOverrides: [], skillStats: {}, marketSources: [], marketStats: {} };
  }
  const now = opts.now ?? (() => /* @__PURE__ */ new Date());
  const disabled = Array.isArray(hub.disabled) ? hub.disabled.filter(isRecord) : [];
  const existingIndex = disabled.findIndex((entry) => entry.name === name2);
  if (value.disabled === true) {
    if (existingIndex === -1) {
      const local = localSkillPath(opts.pathCtx, name2);
      disabled.push({ name: name2, description: local.description, path: local.path, root: local.root, disabledAt: typeof value.disabledAt === "number" ? value.disabledAt : now().getTime() });
    }
  } else if (existingIndex !== -1) {
    disabled.splice(existingIndex, 1);
  }
  hub.disabled = disabled;
  const wantedTags = new Set(Array.isArray(value.tags) ? value.tags.filter((t) => typeof t === "string") : []);
  const definitions = isRecord(value.definitions) ? value.definitions : {};
  const tagsArray = Array.isArray(hub.tags) ? hub.tags : hub.tags = [];
  for (const definition of Array.isArray(definitions.tags) ? definitions.tags : []) {
    if (!isRecord(definition) || typeof definition.name !== "string") continue;
    if (!tagsArray.some((tag) => isRecord(tag) && tag.name === definition.name)) {
      tagsArray.push(JSON.parse(JSON.stringify(definition)));
    }
  }
  for (const tagName of wantedTags) {
    if (!tagsArray.some((tag) => isRecord(tag) && tag.name === tagName)) tagsArray.push({ name: tagName, skillNames: [] });
  }
  if (Array.isArray(hub.tags)) {
    for (const tag of hub.tags) {
      if (!isRecord(tag) || typeof tag.name !== "string") continue;
      const names = Array.isArray(tag.skillNames) ? tag.skillNames.filter((n) => typeof n === "string") : [];
      const has = names.includes(name2);
      if (wantedTags.has(tag.name) && !has) names.push(name2);
      else if (!wantedTags.has(tag.name) && has) names.splice(names.indexOf(name2), 1);
      tag.skillNames = names;
    }
  }
  const wantedSources = new Set(Array.isArray(value.sources) ? value.sources.filter((s) => typeof s === "string") : []);
  const sourcesArray = Array.isArray(hub.sources) ? hub.sources : hub.sources = [];
  for (const definition of Array.isArray(definitions.sources) ? definitions.sources : []) {
    if (!isRecord(definition) || typeof definition.repo !== "string") continue;
    const id = sourceIdentity(definition);
    if (!sourcesArray.some((source) => isRecord(source) && sourceIdentity(source) === id)) {
      sourcesArray.push(JSON.parse(JSON.stringify(definition)));
    }
  }
  if (Array.isArray(hub.sources)) {
    for (const source of hub.sources) {
      if (!isRecord(source) || typeof source.repo !== "string" || !Array.isArray(source.skills)) continue;
      const id = `${source.repo}@${typeof source.ref === "string" ? source.ref : ""}`;
      const names = source.skills.filter((n) => typeof n === "string");
      const has = names.includes(name2);
      if (wantedSources.has(id) && !has) names.push(name2);
      else if (!wantedSources.has(id) && has) names.splice(names.indexOf(name2), 1);
      source.skills = names;
    }
  }
  mkdirSync3(dirname2(file), { recursive: true });
  const temp = `${file}.${process.pid}.${randomBytes2(4).toString("hex")}.tmp`;
  writeFileSync3(temp, `${JSON.stringify(hub, null, 2)}
`, { encoding: "utf8", mode: 384 });
  renameSync2(temp, file);
  return { status: "applied" };
}
async function removeLocalItem(item, opts) {
  try {
    switch (item.category) {
      case "skill": {
        if (item.id.startsWith("skill:user:")) {
          rmSync2(join6(opts.pathCtx.dshHome, "skills", item.name), { recursive: true, force: true });
          return { status: "applied" };
        }
        if (item.id.startsWith("skill:workspace:")) {
          const root = resolveWorkspaceSkillRoot(opts, item.meta);
          if (!root) return { status: "manual", reason: "workspace-missing" };
          rmSync2(join6(root, ".dsh", "skills", item.name), { recursive: true, force: true });
          return { status: "applied" };
        }
        return { status: "manual", reason: "unknown-skill-scope" };
      }
      case "data": {
        if (item.meta.source === "memory" || item.id === "memory:user") {
          rmSync2(join6(opts.pathCtx.dshHome, "memory"), { recursive: true, force: true });
          return { status: "applied" };
        }
        if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(item.name)) return { status: "error", message: "plugin data folder name is unsafe" };
        rmSync2(join6(opts.pathCtx.dshHome, "data", item.name), { recursive: true, force: true });
        return { status: "applied" };
      }
      case "plugin": {
        const profile = typeof item.meta.profile === "string" ? item.meta.profile : item.id.split(":")[1];
        if (!opts.cli) return { status: "manual", reason: "cli-missing", hint: `Remove it manually: dsh plugin --profile ${profile} remove ${item.name}` };
        const result = await opts.cli.runner(["plugin", "--profile", profile, "remove", item.name]);
        if (result.code !== 0) return { status: "manual", reason: "plugin-remove-failed", hint: tail(result.stderr || result.stdout) };
        return { status: "applied" };
      }
      case "mcp":
      case "agent":
      case "setting": {
        const parts = item.id.split(":");
        const profile = parts[1];
        const rowId = parts.slice(2).join(":");
        if (!profile || !rowId) return { status: "error", message: "cannot derive row identity" };
        await opts.rowEditor.remove(profile, rowId);
        return { status: "applied" };
      }
      default:
        return { status: "manual", reason: "cannot-remove" };
    }
  } catch (error) {
    return { status: "error", message: error.message };
  }
}

// src/server/apply/patch.ts
import { existsSync as existsSync7, mkdirSync as mkdirSync4, readFileSync as readFileSync5, writeFileSync as writeFileSync4 } from "node:fs";
import { dirname as dirname3, join as join7 } from "node:path";
var PatchEditError = class extends Error {
};
function findRow(entries, rowId) {
  for (const entry of entries) {
    if (Array.isArray(entry.insert)) {
      for (const inner of entry.insert) {
        if (isRecord(inner) && inner.id === rowId) return { entry: inner, insert: entry.insert };
      }
    } else if (entry.id === rowId) {
      return { entry, insert: null };
    }
  }
  return null;
}
var DirectPatchEditor = class {
  constructor(pathCtx, issues) {
    this.pathCtx = pathCtx;
    this.issues = issues;
  }
  pathCtx;
  issues;
  file(profile) {
    return join7(profileDir(this.pathCtx, profile), "cordis.patch.yml");
  }
  read(profile) {
    const file = this.file(profile);
    if (!existsSync7(file)) return [];
    const text = readFileSync5(file, "utf8");
    if (!text.trim()) return [];
    let parsed;
    try {
      parsed = load(text);
    } catch (error) {
      throw new PatchEditError(`cannot parse ${file}: ${error.message}`);
    }
    if (parsed === null || parsed === void 0) return [];
    if (!Array.isArray(parsed)) throw new PatchEditError(`${file} is not a YAML list`);
    return parsed;
  }
  write(profile, entries) {
    const file = this.file(profile);
    mkdirSync4(dirname3(file), { recursive: true });
    const body = dump(entries, { lineWidth: -1, noRefs: true, quotingType: '"' });
    const header = "# Edited by dsh-sync-helper. The host configEditor preserves comments; this file was rewritten in headless mode.\n";
    writeFileSync4(file, header + body, { encoding: "utf8", mode: 384 });
  }
  async has(profile, rowId) {
    return findRow(this.read(profile), rowId) !== null;
  }
  async upsert(row) {
    const entries = this.read(row.profile);
    const found = findRow(entries, row.rowId);
    if (found) {
      found.entry.config = row.config;
      if (row.rowName && !found.entry.name) found.entry.name = row.rowName;
      if (row.disabled === true) found.entry.disabled = true;
      else delete found.entry.disabled;
      this.write(row.profile, entries);
      return;
    }
    const newRow = { id: row.rowId, config: row.config };
    if (row.rowName) newRow.name = row.rowName;
    if (row.disabled === true) newRow.disabled = true;
    const last = entries[entries.length - 1];
    if (last && Array.isArray(last.insert) && Object.keys(last).every((k) => k === "insert")) {
      ;
      last.insert.push(newRow);
    } else {
      entries.push({ insert: [newRow] });
    }
    this.write(row.profile, entries);
  }
  async remove(profile, rowId) {
    const entries = this.read(profile);
    const next = [];
    for (const entry of entries) {
      if (Array.isArray(entry.insert)) {
        const filtered = entry.insert.filter((inner) => !(isRecord(inner) && inner.id === rowId));
        if (filtered.length > 0) next.push({ ...entry, insert: filtered });
      } else if (entry.id !== rowId) {
        next.push(entry);
      }
    }
    if (next.length !== entries.length || JSON.stringify(next) !== JSON.stringify(entries)) this.write(profile, next);
  }
};

// src/server/scan/data.ts
import { existsSync as existsSync9, readdirSync as readdirSync5 } from "node:fs";
import { join as join9 } from "node:path";

// src/server/scan/plugins.ts
import { existsSync as existsSync8, lstatSync as lstatSync2, readdirSync as readdirSync4, realpathSync } from "node:fs";
import { join as join8, resolve as resolve5 } from "node:path";
var SELF_PLUGIN_NAME = "dsh-sync-helper";
function currentPlatformTag() {
  return `${process.platform}-${process.arch}`;
}
var EXCLUDED_DIRS = /* @__PURE__ */ new Set(["node_modules", ".git", ".tmp", "coverage", ".vitest", ".cache", ".turbo", ".parcel-cache", ".idea", ".vscode"]);
function shouldExcludeFromPackage(relativePath, name2) {
  if (EXCLUDED_DIRS.has(name2)) return true;
  if (relativePath === ".DS_Store" || name2 === "Thumbs.db") return true;
  if (/\.log$/i.test(name2) && !relativePath.includes("/")) return true;
  return false;
}
function classifySpec(spec, name2) {
  const s = spec.trim();
  if (/^(github:|git\+|git:|git@|ssh:\/\/)/.test(s) || /^https?:\/\/.+\.git(#|$)/.test(s)) {
    return { source: "git", normalized: s, version: "" };
  }
  if (s.startsWith("npm:")) {
    const rest = s.slice(4);
    return { source: "npm", normalized: rest, version: rest.startsWith(name2 + "@") ? rest.slice(name2.length + 1) : rest };
  }
  return { source: "npm", normalized: `${name2}@${s}`, version: s };
}
function scanPlugins(options) {
  const items = [];
  const issues = [];
  const platformTag = options.platformTag ?? currentPlatformTag();
  for (const profile of options.profiles) {
    const dir = profileDir(options.pathCtx, profile);
    const pkgFile = join8(dir, "package.json");
    const pkg = readJsonFile(pkgFile);
    if (!isRecord(pkg)) {
      issues.push({ category: "plugins", message: `profile ${profile} has no readable package.json` });
      continue;
    }
    const deps = isRecord(pkg.dependencies) ? pkg.dependencies : {};
    const dshSection = isRecord(pkg.dsh) ? pkg.dsh : {};
    const profileSection = isRecord(dshSection.profile) ? dshSection.profile : {};
    const bundles = Array.isArray(profileSection.bundles) ? profileSection.bundles.filter((b) => typeof b === "string") : [];
    const patchRows = readPatchRows(join8(dir, "cordis.patch.yml"));
    const patchNames = /* @__PURE__ */ new Set();
    for (const row of [...patchRows.top, ...patchRows.inserted]) {
      if (typeof row.name === "string") patchNames.add(row.name);
    }
    const listed = /* @__PURE__ */ new Set();
    for (const [name2, rawSpec] of Object.entries(deps)) {
      if (name2 === SELF_PLUGIN_NAME || typeof rawSpec !== "string") continue;
      listed.add(name2);
      try {
        const item = buildPluginItem({ profile, name: name2, spec: rawSpec, dir, bundles, patchNames, platformTag, issues });
        if (item) items.push(item);
      } catch (error) {
        issues.push({ category: "plugins", itemId: `plugin:${profile}:${name2}`, message: error.message });
      }
    }
    const nodeModules = join8(dir, "node_modules");
    if (existsSync8(nodeModules)) {
      let names = [];
      try {
        names = readdirSync4(nodeModules);
      } catch {
        names = [];
      }
      for (const entry of names.sort()) {
        if (entry.startsWith(".") || entry === "bin") continue;
        const candidates = [];
        if (entry.startsWith("@")) {
          try {
            for (const child of readdirSync4(join8(nodeModules, entry)).sort()) candidates.push(`${entry}/${child}`);
          } catch {
          }
        } else {
          candidates.push(entry);
        }
        for (const name2 of candidates) {
          if (listed.has(name2) || name2 === SELF_PLUGIN_NAME) continue;
          const linkPath = join8(nodeModules, ...name2.split("/"));
          try {
            if (!lstatSync2(linkPath).isSymbolicLink()) continue;
            const target = realpathSync(linkPath);
            const targetPkg = readJsonFile(join8(target, "package.json"));
            if (!isRecord(targetPkg)) continue;
            const item = buildPluginItem({ profile, name: name2, spec: `link:${target}`, dir, bundles, patchNames, platformTag, issues, forceEnabled: patchNames.has(name2) || bundles.includes(name2) });
            if (item) items.push(item);
          } catch {
          }
        }
      }
    }
  }
  items.sort((a, b) => a.id.localeCompare(b.id));
  return { items, issues };
}
function buildPluginItem(args) {
  const { profile, name: name2, spec, dir, bundles, platformTag, issues } = args;
  const enabled = args.forceEnabled ?? bundles.includes(name2);
  const originPath = join8(dir, "package.json");
  const nodesDir = join8(dir, "node_modules", ...name2.split("/"));
  const installedPkg = readJsonFile(join8(nodesDir, "package.json"));
  const installedVersion = isRecord(installedPkg) && typeof installedPkg.version === "string" ? installedPkg.version : "";
  if (spec.startsWith("link:") || spec.startsWith("file:")) {
    const rawTarget = spec.slice(spec.indexOf(":") + 1).trim();
    let target = null;
    const direct = resolve5(dir, rawTarget);
    if (existsSync8(join8(direct, "package.json"))) target = direct;
    if (!target) {
      try {
        const real = realpathSync(nodesDir);
        if (existsSync8(join8(real, "package.json"))) target = real;
      } catch {
      }
    }
    if (!target) {
      issues.push({ category: "plugins", itemId: `plugin:${profile}:${name2}`, message: `local plugin ${name2} was not found at its link target on this machine` });
      return null;
    }
    const realDir = realpathSync(target);
    const pkg = readJsonFile(join8(realDir, "package.json"));
    const version = isRecord(pkg) && typeof pkg.version === "string" ? pkg.version : "0.0.0";
    const entries = collectDirectoryEntries(realDir, name2, {
      exclude: shouldExcludeFromPackage,
      onSkip: (relativePath, reason) => {
        if (reason !== "symlink skipped") issues.push({ category: "plugins", itemId: `plugin:${profile}:${name2}`, message: `packaging ${name2}: skipped ${relativePath} (${reason})` });
      }
    });
    if (!entries.some((e) => e.path === `${name2}/package.json`)) {
      issues.push({ category: "plugins", itemId: `plugin:${profile}:${name2}`, message: `local plugin ${name2} has no package.json` });
      return null;
    }
    const tarBytes = packTarGz(entries, { level: 6 });
    const tarHash = sha256(tarBytes);
    const descriptor2 = {
      kind: "plugin",
      profile,
      name: name2,
      version,
      source: "local",
      enabled,
      tarball: { hash: tarHash, size: tarBytes.length },
      builtFor: platformTag
    };
    const bytes2 = Buffer.from(JSON.stringify(descriptor2), "utf8");
    const hash2 = sha256Hex(bytes2);
    return {
      id: `plugin:${profile}:${name2}`,
      category: "plugin",
      name: name2,
      hash: hash2,
      blob: { hash: hash2, size: bytes2.length },
      meta: {
        source: "local",
        version,
        scope: "profile",
        profile,
        platform: platformTag,
        machineBound: false,
        origin: "link",
        tarballSize: tarBytes.length
      },
      bytes: bytes2,
      json: descriptor2,
      extraObjects: [{ hash: tarHash, bytes: tarBytes }],
      originPath
    };
  }
  const classified = classifySpec(spec, name2);
  const descriptor = {
    kind: "plugin",
    profile,
    name: name2,
    version: installedVersion || classified.version,
    source: classified.source,
    spec: classified.normalized,
    enabled
  };
  const bytes = Buffer.from(JSON.stringify(descriptor), "utf8");
  const hash = sha256Hex(bytes);
  return {
    id: `plugin:${profile}:${name2}`,
    category: "plugin",
    name: name2,
    hash,
    blob: { hash, size: bytes.length },
    meta: {
      source: classified.source,
      version: descriptor.version,
      scope: "profile",
      profile,
      platform: platformTag,
      machineBound: false
    },
    bytes,
    json: descriptor,
    originPath
  };
}

// src/server/scan/data.ts
function scanMemory(options) {
  const items = [];
  const issues = [];
  const dir = join9(options.pathCtx.dshHome, "memory");
  if (!existsSync9(dir)) return { items, issues };
  try {
    const entries = collectDirectoryEntries(dir, "memory", {
      exclude: (_rel, n) => n === ".DS_Store" || n === "Thumbs.db" || n === ".tmp"
    });
    const bytes = packTarGz(entries, { level: 6 });
    items.push(
      makeBlobItem({
        id: "memory:user",
        category: "data",
        name: "memory",
        meta: { scope: "user", source: "memory", description: "DSH global memory" },
        bytes,
        originPath: dir
      })
    );
  } catch (error) {
    issues.push({ category: "memory", itemId: "memory:user", message: error.message });
  }
  return { items, issues };
}
function scanPluginData(options) {
  const items = [];
  const issues = [];
  const root = join9(options.pathCtx.dshHome, "data");
  if (!existsSync9(root)) return { items, issues };
  let names = [];
  try {
    names = readdirSync5(root, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith(".") && d.name !== SELF_PLUGIN_NAME).map((d) => d.name).sort();
  } catch (error) {
    issues.push({ category: "pluginData", message: error.message });
    return { items, issues };
  }
  for (const name2 of names) {
    const dir = join9(root, name2);
    try {
      const entries = collectDirectoryEntries(dir, name2, {
        exclude: (_rel, n) => n === "node_modules" || n === ".git" || n === ".DS_Store" || n === "Thumbs.db"
      });
      const bytes = packTarGz(entries, { level: 6 });
      items.push(
        makeBlobItem({
          id: `data:${name2}`,
          category: "data",
          name: name2,
          meta: { scope: "user", source: "plugin-data", machineBound: true },
          bytes,
          originPath: dir
        })
      );
    } catch (error) {
      issues.push({ category: "pluginData", itemId: `data:${name2}`, message: error.message });
    }
  }
  return { items, issues };
}

// src/server/scan/rows.ts
import { join as join10 } from "node:path";
function scanRows(options) {
  const items = [];
  const issues = [];
  for (const profile of options.profiles) {
    const file = join10(profileDir(options.pathCtx, profile), "cordis.patch.yml");
    const rows = readPatchRows(file);
    if (rows.parseError) {
      issues.push({ category: "settings", message: `cannot parse profile patch for ${profile}: ${rows.parseError}` });
      continue;
    }
    const seen = /* @__PURE__ */ new Set();
    for (const row of [...rows.inserted, ...rows.top]) {
      const rowId = typeof row.id === "string" ? row.id : "";
      if (!rowId || seen.has(rowId)) continue;
      seen.add(rowId);
      const kind = classifyRow(row);
      if (kind === "skip") continue;
      const config = rowConfig(row);
      if (!config) continue;
      const ported = mapStringsDeep(config, (s) => toPortablePath(s, options.pathCtx));
      const rowName = typeof row.name === "string" ? row.name : void 0;
      const value = {
        rowId,
        rowName: rowName ?? null,
        profile,
        config: ported
      };
      if (row.disabled === true) value.disabled = true;
      const prefix = kind === "mcp" ? "mcp" : kind === "agent" ? "agent" : "setting";
      const displayName = kind === "mcp" && typeof ported.serverName === "string" ? ported.serverName : rowId;
      items.push(
        makeJsonItem({
          id: `${prefix}:${profile}:${rowId}`,
          category: kind,
          name: displayName,
          meta: {
            scope: "profile",
            source: profile,
            version: rowName,
            transport: typeof ported.transport === "string" ? ported.transport : void 0,
            machineBound: kind === "mcp" ? isMachineBoundCommand(ported.command) : false
          },
          value,
          originPath: file
        })
      );
    }
  }
  return { items, issues };
}

// src/server/scan/index.ts
function emptyCounts() {
  return { plugins: 0, skills: 0, skillState: 0, mcp: 0, agents: 0, settings: 0, memory: 0, pluginData: 0, credentials: 0 };
}
function scanLocal(options) {
  const items = [];
  const issues = [];
  const counts = emptyCounts();
  const collect = (result) => {
    items.push(...result.items);
    issues.push(...result.issues);
    for (const issue of result.issues) {
      void issue;
    }
  };
  collect(scanPlugins({ pathCtx: options.pathCtx, profiles: options.profiles }));
  collect(scanSkills({ pathCtx: options.pathCtx, workspaceRoots: options.settings.workspaceRoots }));
  if (options.settings.categories.skillState) collect(scanSkillState({ pathCtx: options.pathCtx }));
  collect(scanRows({ pathCtx: options.pathCtx, profiles: options.profiles }));
  collect(scanMemory({ pathCtx: options.pathCtx }));
  collect(scanPluginData({ pathCtx: options.pathCtx }));
  const vaultEnabled = options.settings.categories.credentials && options.settings.credentials.enabled;
  collect(scanVault({ pathCtx: options.pathCtx, enabled: vaultEnabled, passphrase: options.passphrase ?? null, dataDir: options.dataDir }));
  for (const item of items) {
    const category = item.category === "plugin" ? "plugins" : item.category === "skill" ? "skills" : item.category === "skillState" ? "skillState" : item.category === "mcp" ? "mcp" : item.category === "agent" ? "agents" : item.category === "setting" ? "settings" : item.category === "credentials" ? "credentials" : item.meta.source === "memory" ? "memory" : "pluginData";
    counts[category] += 1;
  }
  return { items, issues, counts };
}

// src/server/state.ts
import { mkdirSync as mkdirSync5, readFileSync as readFileSync6, renameSync as renameSync3, rmSync as rmSync3, writeFileSync as writeFileSync5, existsSync as existsSync10, copyFileSync } from "node:fs";
import { randomBytes as randomBytes3, randomUUID } from "node:crypto";
import { hostname } from "node:os";
import { join as join11 } from "node:path";
var HISTORY_LIMIT = 60;
var StateStore = class {
  constructor(dir, now = () => /* @__PURE__ */ new Date()) {
    this.dir = dir;
    this.now = now;
    this.file = join11(dir, "state.json");
  }
  dir;
  now;
  file;
  cache = null;
  load() {
    if (this.cache) return this.cache;
    mkdirSync5(this.dir, { recursive: true, mode: 448 });
    let raw = null;
    try {
      raw = readFileSync6(this.file, "utf8");
    } catch {
      raw = null;
    }
    if (raw === null) {
      const state = defaultState(randomUUID(), hostname() || "computer", this.now().toISOString());
      this.cache = state;
      this.persist(state);
      return state;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || parsed.format !== FORMAT_VERSION) throw new Error("unsupported state format");
      this.cache = normalizeState(parsed, this.now);
      return this.cache;
    } catch (error) {
      const backup = `${this.file}.corrupt-${this.now().getTime()}.bak`;
      try {
        copyFileSync(this.file, backup);
      } catch {
      }
      const state = defaultState(randomUUID(), hostname() || "computer", this.now().toISOString());
      this.cache = state;
      this.persist(state);
      return state;
    }
  }
  save(state) {
    this.cache = state;
    this.persist(state);
  }
  update(mutator) {
    const state = this.load();
    mutator(state);
    this.save(state);
    return state;
  }
  invalidate() {
    this.cache = null;
  }
  persist(state) {
    mkdirSync5(this.dir, { recursive: true, mode: 448 });
    const temp = `${this.file}.${process.pid}.${randomBytes3(6).toString("hex")}.tmp`;
    const text = JSON.stringify(state, null, 2);
    try {
      writeFileSync5(temp, text, { encoding: "utf8", mode: 384, flag: "wx" });
      renameSync3(temp, this.file);
    } catch (error) {
      try {
        rmSync3(temp, { force: true });
      } catch {
      }
      throw error;
    }
  }
  appendHistory(record) {
    const state = this.load();
    state.history = [record, ...state.history].slice(0, HISTORY_LIMIT);
    this.save(state);
  }
};
function normalizeState(input, now = () => /* @__PURE__ */ new Date()) {
  if (input === null || typeof input !== "object") input = {};
  const defaults = defaultSettings();
  const settingsIn = input.settings ?? {};
  const categoriesIn = settingsIn.categories ?? {};
  const credentialsIn = settingsIn.credentials ?? {};
  const vaultEnabled = credentialsIn.enabled === true && categoriesIn.credentials === true;
  const categories = {};
  for (const category of SYNC_CATEGORIES) {
    categories[category] = typeof categoriesIn[category] === "boolean" ? categoriesIn[category] : defaults.categories[category];
  }
  categories.credentials = vaultEnabled;
  const autoIn = typeof settingsIn.autoSync === "object" && settingsIn.autoSync ? settingsIn.autoSync : {};
  const dailyTimes = Array.isArray(autoIn.dailyTimes) ? [...new Set(autoIn.dailyTimes.map(normalizeClockTime).filter((t) => t !== null))].sort() : [...defaults.autoSync.dailyTimes];
  const autoSync = {
    enabled: typeof autoIn.enabled === "boolean" ? autoIn.enabled : defaults.autoSync.enabled,
    everyMinutes: typeof autoIn.everyMinutes === "number" && Number.isFinite(autoIn.everyMinutes) && autoIn.everyMinutes >= 1 && autoIn.everyMinutes <= 1440 ? Math.round(autoIn.everyMinutes) : null,
    dailyTimes,
    onStartup: typeof autoIn.onStartup === "boolean" ? autoIn.onStartup : defaults.autoSync.onStartup,
    onExit: typeof autoIn.onExit === "boolean" ? autoIn.onExit : defaults.autoSync.onExit,
    autoApplyLowRisk: typeof autoIn.autoApplyLowRisk === "boolean" ? autoIn.autoApplyLowRisk : defaults.autoSync.autoApplyLowRisk
  };
  const offlineIn = typeof settingsIn.offline === "object" && settingsIn.offline ? settingsIn.offline : {};
  const offline = {
    folderEmbed: typeof offlineIn.folderEmbed === "boolean" ? offlineIn.folderEmbed : defaults.offline.folderEmbed,
    gitEmbed: typeof offlineIn.gitEmbed === "boolean" ? offlineIn.gitEmbed : defaults.offline.gitEmbed
  };
  const settings = {
    destination: normalizeDestination(settingsIn.destination),
    profiles: Array.isArray(settingsIn.profiles) ? [...new Set(settingsIn.profiles.filter((p) => typeof p === "string" && /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(p)))] : [],
    categories,
    workspaceRoots: Array.isArray(settingsIn.workspaceRoots) ? [...new Set(settingsIn.workspaceRoots.filter((p) => typeof p === "string" && p.trim().length > 0).map((p) => p.trim()))] : [],
    autoSync,
    offline,
    credentials: { enabled: vaultEnabled },
    language: settingsIn.language === "zh" || settingsIn.language === "en" ? settingsIn.language : "auto"
  };
  const prefs = {};
  if (input.prefs && typeof input.prefs === "object") {
    for (const [id, value] of Object.entries(input.prefs)) {
      if (!value || typeof value !== "object" || !isValidItemId(id)) continue;
      const entry = {};
      if (value.localOnly === true) entry.localOnly = true;
      if (value.fieldOverrides && typeof value.fieldOverrides === "object" && !Array.isArray(value.fieldOverrides)) {
        const cleaned = cleanJson(value.fieldOverrides);
        if (cleaned && Object.keys(cleaned).length > 0) entry.fieldOverrides = cleaned;
      }
      if (Object.keys(entry).length > 0) prefs[id] = entry;
    }
  }
  let baseline;
  if (input.baseline && typeof input.baseline === "object" && input.baseline.items && typeof input.baseline.items === "object") {
    baseline = {
      destinationKey: String(input.baseline.destinationKey ?? ""),
      spaceId: String(input.baseline.spaceId ?? ""),
      revision: Number(input.baseline.revision ?? 0),
      syncedAt: String(input.baseline.syncedAt ?? ""),
      items: Object.fromEntries(
        Object.entries(input.baseline.items).filter((entry) => typeof entry[1] === "string" && entry[1].length > 0 && entry[1].length <= 128)
      )
    };
  }
  const history = Array.isArray(input.history) ? input.history.filter(isRecordLike).slice(0, HISTORY_LIMIT) : [];
  return {
    format: FORMAT_VERSION,
    deviceId: typeof input.deviceId === "string" && input.deviceId ? input.deviceId : randomUUID(),
    deviceName: typeof input.deviceName === "string" && input.deviceName ? input.deviceName : hostname() || "computer",
    createdAt: typeof input.createdAt === "string" ? input.createdAt : now().toISOString(),
    settings,
    prefs,
    ...baseline ? { baseline } : {},
    history
  };
}
function normalizeClockTime(value) {
  if (typeof value !== "string") return null;
  const match = /^(\d{1,2}):([0-5]\d)$/.exec(value.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  if (hour > 23) return null;
  return `${String(hour).padStart(2, "0")}:${match[2]}`;
}
function isValidItemId(id) {
  if (typeof id !== "string" || id.length === 0 || id.length > 400) return false;
  if (id.includes("..") || /[\u0000-\u001f]/.test(id)) return false;
  return /^[a-z][a-z0-9-]*:./.test(id);
}
function cleanJson(value) {
  if (value === null || typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (Array.isArray(value)) return value.map((entry) => {
    const cleaned = cleanJson(entry);
    return cleaned === void 0 ? null : cleaned;
  });
  if (typeof value === "object") {
    const out = {};
    for (const [key, entry] of Object.entries(value)) {
      const cleaned = cleanJson(entry);
      if (cleaned !== void 0) out[key] = cleaned;
    }
    return out;
  }
  return void 0;
}
function isRecordLike(value) {
  return !!value && typeof value === "object" && typeof value.id === "string" && typeof value.at === "string";
}
function normalizeDestination(value) {
  if (!value || typeof value !== "object") return null;
  const raw = value;
  if (raw.type === "folder" && typeof raw.path === "string" && raw.path.trim() !== "") {
    let path = raw.path.trim().replace(/\\/g, "/").replace(/\/{2,}/g, "/");
    if (path.length > 3 && path.endsWith("/")) path = path.replace(/\/+$/, "");
    return { type: "folder", path };
  }
  if (raw.type === "git" && typeof raw.url === "string" && raw.url.trim() !== "") {
    const branch = typeof raw.branch === "string" && raw.branch.trim() ? raw.branch.trim() : void 0;
    const rawSegments = typeof raw.path === "string" ? raw.path.trim().replace(/\\/g, "/").split("/") : [];
    const segments = rawSegments.includes("..") ? [] : rawSegments.filter((part) => part !== "" && part !== ".");
    const path = segments.length > 0 ? segments.join("/") : void 0;
    return { type: "git", url: raw.url.trim(), ...branch ? { branch } : {}, ...path ? { path } : {} };
  }
  return null;
}
function destinationKey(destination) {
  if (!destination) return "";
  if (destination.type === "folder") return `folder:${resolveLoose(destination.path)}`;
  return `git:${destination.url}#${destination.branch ?? "main"}#${destination.path ?? ""}`;
}
function resolveLoose(path) {
  return path.replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
}

// src/server/storage/folder.ts
import { createHash as createHash3 } from "node:crypto";
import {
  closeSync,
  existsSync as existsSync11,
  mkdirSync as mkdirSync6,
  openSync,
  readFileSync as readFileSync7,
  renameSync as renameSync4,
  rmSync as rmSync4,
  statSync as statSync2,
  unlinkSync,
  writeFileSync as writeFileSync6,
  writeSync
} from "node:fs";
import { dirname as dirname4, join as join12, resolve as resolve6 } from "node:path";

// src/server/storage/types.ts
var StorageError = class extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
    this.name = "StorageError";
  }
  code;
};
function validateManifest(value) {
  const raw = value;
  if (!raw || typeof raw !== "object" || raw.kind !== "dsh-sync-space" || raw.format !== 1 || typeof raw.spaceId !== "string" || !raw.spaceId) {
    throw new StorageError("CORRUPT_SPACE", "sync space manifest is missing or invalid");
  }
  return raw;
}
function validateHead(value) {
  const raw = value;
  if (!raw || typeof raw !== "object" || raw.kind !== "dsh-sync-head" || raw.format !== 1 || typeof raw.spaceId !== "string" || typeof raw.revision !== "number" || !Number.isInteger(raw.revision) || raw.revision < 1 || !Array.isArray(raw.items)) {
    throw new StorageError("CORRUPT_SPACE", "sync head is missing or invalid");
  }
  for (const item of raw.items) validateHeadItem(item);
  return raw;
}
function validateHeadItem(item) {
  const raw = item;
  if (!raw || typeof raw !== "object" || typeof raw.id !== "string" || typeof raw.hash !== "string" || !/^[a-f0-9]{64}$/.test(raw.hash)) {
    throw new StorageError("CORRUPT_SPACE", "sync head contains an invalid item");
  }
  const blob = raw.blob;
  if (!blob || typeof blob.hash !== "string" || typeof blob.size !== "number") {
    throw new StorageError("CORRUPT_SPACE", "sync head item has an invalid blob reference");
  }
  if (typeof raw.category !== "string" || typeof raw.name !== "string") {
    throw new StorageError("CORRUPT_SPACE", "sync head item is missing category or name");
  }
}

// src/server/storage/folder.ts
var LOCK_NAME = ".dsh-sync.lock";
var LOCK_STALE_MS = 12e4;
var SNAPSHOT_KEEP = 30;
var FolderStorage = class {
  constructor(folderPath, options = {}) {
    this.folderPath = folderPath;
    this.root = resolve6(folderPath);
    this.now = options.now ?? (() => /* @__PURE__ */ new Date());
    this.label = `folder:${this.root}`;
  }
  folderPath;
  kind = "folder";
  label;
  root;
  now;
  async readManifest() {
    const file = join12(this.root, "dsh-sync.json");
    if (!existsSync11(file)) return null;
    return validateManifest(this.readJson(file, "manifest"));
  }
  async readHead() {
    const file = join12(this.root, "head.json");
    if (!existsSync11(file)) return null;
    return validateHead(this.readJson(file, "head"));
  }
  async readObject(hash) {
    if (!/^[a-f0-9]{64}$/.test(hash)) throw new StorageError("CORRUPT_SPACE", "invalid object hash");
    const file = join12(this.root, "objects", hash.slice(0, 2), hash);
    if (!existsSync11(file)) return null;
    return readFileSync7(file);
  }
  async commit(input) {
    const { head } = input;
    if (head.items.length > 2e4) throw new StorageError("IO", "snapshot has too many items");
    mkdirSync6(this.root, { recursive: true });
    const release = this.acquireLock();
    try {
      const manifest = await this.readManifest();
      const current = await this.readHead();
      if (current === null) {
        if (input.expectedRevision !== null) {
          throw new StorageError("STALE_REVISION", "sync space was removed or reset since the last sync");
        }
        if (!input.manifest) throw new StorageError("CORRUPT_SPACE", "manifest required to initialise a sync space");
        if (head.revision !== 1) throw new StorageError("CORRUPT_SPACE", "first commit must have revision 1");
      } else {
        if (manifest === null) throw new StorageError("CORRUPT_SPACE", "sync space has a head but no manifest");
        if (head.spaceId !== manifest.spaceId) throw new StorageError("CORRUPT_SPACE", "head spaceId does not match manifest");
        if (input.expectedRevision === null) {
          throw new StorageError("STALE_REVISION", "sync space was initialised by another computer");
        }
        if (current.revision !== input.expectedRevision) {
          throw new StorageError("STALE_REVISION", `remote revision is ${current.revision}, expected ${input.expectedRevision}`);
        }
        if (head.revision !== current.revision + 1) throw new StorageError("CORRUPT_SPACE", "new revision must increment by one");
      }
      for (const object of input.objects) {
        this.writeObject(object.hash, object.bytes);
      }
      if (current && current.revision !== head.revision) {
        this.writeSnapshot(current);
      }
      this.writeSnapshot(head);
      this.writeJsonAtomic(join12(this.root, "dsh-sync.json"), input.manifest ?? manifest);
      this.writeJsonAtomic(join12(this.root, "head.json"), head);
      this.pruneSnapshots(head.revision);
      return { revision: head.revision, head };
    } finally {
      release();
    }
  }
  readJson(file, what) {
    let text;
    try {
      text = readFileSync7(file, "utf8");
    } catch (error) {
      throw new StorageError("IO", `cannot read sync ${what}: ${error.message}`);
    }
    try {
      return JSON.parse(text);
    } catch {
      throw new StorageError("CORRUPT_SPACE", `sync ${what} is not valid JSON`);
    }
  }
  writeObject(hash, bytes) {
    if (createHash3("sha256").update(bytes).digest("hex") !== hash) {
      throw new StorageError("IO", `object ${hash.slice(0, 12)} does not match its hash`);
    }
    const dir = join12(this.root, "objects", hash.slice(0, 2));
    const target = join12(dir, hash);
    if (existsSync11(target)) return;
    mkdirSync6(dir, { recursive: true });
    writeJsonBytesAtomic(target, bytes);
  }
  writeSnapshot(head) {
    const dir = join12(this.root, "snapshots");
    mkdirSync6(dir, { recursive: true });
    const target = join12(dir, `${String(head.revision).padStart(6, "0")}.json`);
    try {
      this.writeJsonAtomic(target, head);
    } catch {
    }
  }
  pruneSnapshots(currentRevision) {
    try {
      const dir = join12(this.root, "snapshots");
      for (let rev = 1; rev <= currentRevision - SNAPSHOT_KEEP; rev++) {
        rmSync4(join12(dir, `${String(rev).padStart(6, "0")}.json`), { force: true });
      }
    } catch {
    }
  }
  writeJsonAtomic(file, value) {
    mkdirSync6(dirname4(file), { recursive: true });
    writeJsonBytesAtomic(file, Buffer.from(JSON.stringify(value, null, 2), "utf8"));
  }
  acquireLock() {
    const lock = join12(this.root, LOCK_NAME);
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const fd = openSync(lock, "wx", 384);
        try {
          writeSync(fd, JSON.stringify({ pid: process.pid, at: this.now().toISOString() }));
        } finally {
          closeSync(fd);
        }
        let released = false;
        return () => {
          if (released) return;
          released = true;
          try {
            unlinkSync(lock);
          } catch {
          }
        };
      } catch (error) {
        if (error.code !== "EEXIST") {
          throw new StorageError("IO", `cannot lock sync folder: ${error.message}`);
        }
        try {
          const now = this.now().getTime();
          let lockedAt = Number.NaN;
          try {
            const parsed = JSON.parse(readFileSync7(lock, "utf8"));
            lockedAt = typeof parsed.at === "number" ? parsed.at : typeof parsed.at === "string" ? Date.parse(parsed.at) : Number.NaN;
          } catch {
          }
          const age = Number.isFinite(lockedAt) ? now - lockedAt : now - statSync2(lock).mtimeMs;
          if (age > LOCK_STALE_MS) {
            rmSync4(lock, { force: true });
            continue;
          }
        } catch {
          continue;
        }
        throw new StorageError("DEST_LOCKED", "another sync is writing to this folder right now");
      }
    }
    throw new StorageError("DEST_LOCKED", "cannot acquire sync folder lock");
  }
};
function writeJsonBytesAtomic(file, bytes) {
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`;
  try {
    writeFileSync6(temp, bytes, { mode: 420, flag: "wx" });
    renameSync4(temp, file);
  } catch (error) {
    try {
      rmSync4(temp, { force: true });
    } catch {
    }
    throw new StorageError("IO", `cannot write ${file}: ${error.message}`);
  }
}

// src/server/storage/git.ts
import { spawn as spawn2 } from "node:child_process";
import { createHash as createHash4 } from "node:crypto";
import { mkdirSync as mkdirSync7, readdirSync as readdirSync6, readFileSync as readFileSync8, rmSync as rmSync5, writeFileSync as writeFileSync7, existsSync as existsSync12 } from "node:fs";
import { dirname as dirname5, join as join13 } from "node:path";
var SNAPSHOT_KEEP2 = 30;
var GitStorage = class {
  kind = "git";
  label;
  cacheDir;
  url;
  pathPrefix;
  gitBin;
  timeoutMs;
  now;
  branch;
  cloned = false;
  queue = Promise.resolve();
  constructor(destination, options) {
    this.url = destination.url;
    this.pathPrefix = normalizePrefix(destination.path);
    this.branch = destination.branch?.trim() || void 0;
    this.gitBin = options.gitBin ?? process.env.DSH_SYNC_GIT_BIN ?? "git";
    this.timeoutMs = options.timeoutMs ?? 18e4;
    this.now = options.now ?? (() => /* @__PURE__ */ new Date());
    this.cacheDir = join13(options.cacheRoot, shortHash(`${sanitizeUrl(this.url)}#${this.pathPrefix}`, 20));
    this.label = `git:${sanitizeUrl(this.url)}${this.branch ? `#${this.branch}` : ""}${this.pathPrefix ? `${this.branch ? "/" : "#"}${this.pathPrefix}` : ""}`;
  }
  enqueue(fn) {
    const run = this.queue.then(fn, fn);
    this.queue = run.then(
      () => void 0,
      () => void 0
    );
    return run;
  }
  refresh() {
    return this.enqueue(async () => {
      await this.prepare();
    });
  }
  readManifest() {
    return this.enqueue(async () => {
      await this.prepare();
      return this.readManifestSync();
    });
  }
  readHead() {
    return this.enqueue(async () => {
      await this.prepare();
      return this.readHeadSync();
    });
  }
  readObject(hash) {
    return this.enqueue(async () => {
      if (!/^[a-f0-9]{64}$/.test(hash)) throw new StorageError("CORRUPT_SPACE", "invalid object hash");
      await this.prepare();
      const file = join13(this.workRoot(), "objects", hash.slice(0, 2), hash);
      if (!existsSync12(file)) return null;
      return readFileSync8(file);
    });
  }
  commit(input) {
    return this.enqueue(async () => {
      await this.prepare();
      const { head } = input;
      const manifest = this.readManifestSync();
      const current = this.readHeadSync();
      if (current === null) {
        if (input.expectedRevision !== null) throw new StorageError("STALE_REVISION", "sync space was removed or reset since the last sync");
        if (!input.manifest) throw new StorageError("CORRUPT_SPACE", "manifest required to initialise a sync space");
        if (head.revision !== 1) throw new StorageError("CORRUPT_SPACE", "first commit must have revision 1");
      } else {
        if (manifest === null) throw new StorageError("CORRUPT_SPACE", "sync space has a head but no manifest");
        if (head.spaceId !== manifest.spaceId) throw new StorageError("CORRUPT_SPACE", "head spaceId does not match manifest");
        if (input.expectedRevision === null) throw new StorageError("STALE_REVISION", "sync space was initialised by another computer");
        if (current.revision !== input.expectedRevision) {
          throw new StorageError("STALE_REVISION", `remote revision is ${current.revision}, expected ${input.expectedRevision}`);
        }
        if (head.revision !== current.revision + 1) throw new StorageError("CORRUPT_SPACE", "new revision must increment by one");
      }
      const root = this.workRoot();
      for (const object of input.objects) {
        if (createHash4("sha256").update(object.bytes).digest("hex") !== object.hash) {
          throw new StorageError("IO", `object ${object.hash.slice(0, 12)} does not match its hash`);
        }
        const target = join13(root, "objects", object.hash.slice(0, 2), object.hash);
        if (existsSync12(target)) continue;
        mkdirSync7(dirname5(target), { recursive: true });
        writeFileSync7(target, object.bytes);
      }
      if (current && current.revision !== head.revision) this.writeSnapshot(current);
      this.writeSnapshot(head);
      this.writeJson(join13(root, "dsh-sync.json"), input.manifest ?? manifest);
      this.writeJson(join13(root, "head.json"), head);
      this.pruneSnapshots(head.revision);
      const rel = this.pathPrefix || ".";
      await this.git(["add", "-A", "--", rel], { cwd: this.cacheDir });
      const status = await this.git(["status", "--porcelain", "--", rel], { cwd: this.cacheDir });
      if (status.stdout.trim() === "") {
        if (current) return { revision: current.revision, head: current };
        throw new StorageError("IO", "nothing to commit for the initial sync space");
      }
      const identity = await this.identityArgs();
      await this.git([...identity, "commit", "--quiet", "-m", input.message], { cwd: this.cacheDir });
      const branch = await this.resolveBranch();
      try {
        await this.git(["push", "--quiet", "origin", `HEAD:refs/heads/${branch}`], { cwd: this.cacheDir });
      } catch (error) {
        const message = error.message ?? "";
        if (/rejected|non-fast-forward|fetch first|failed to push some refs/i.test(message)) {
          throw new StorageError("STALE_REVISION", "the remote branch changed while syncing; please sync again");
        }
        throw error;
      }
      return { revision: head.revision, head };
    });
  }
  /* ---------------------------------------------------------------- */
  workRoot() {
    return this.pathPrefix ? join13(this.cacheDir, ...this.pathPrefix.split("/")) : this.cacheDir;
  }
  readManifestSync() {
    const file = join13(this.workRoot(), "dsh-sync.json");
    if (!existsSync12(file)) return null;
    return validateManifest(parseJson(readFileSync8(file, "utf8"), "manifest"));
  }
  readHeadSync() {
    const file = join13(this.workRoot(), "head.json");
    if (!existsSync12(file)) return null;
    return validateHead(parseJson(readFileSync8(file, "utf8"), "head"));
  }
  writeJson(file, value) {
    mkdirSync7(dirname5(file), { recursive: true });
    writeFileSync7(file, `${JSON.stringify(value, null, 2)}
`, "utf8");
  }
  writeSnapshot(head) {
    try {
      const dir = join13(this.workRoot(), "snapshots");
      mkdirSync7(dir, { recursive: true });
      this.writeJson(join13(dir, `${String(head.revision).padStart(6, "0")}.json`), head);
    } catch {
    }
  }
  pruneSnapshots(currentRevision) {
    try {
      const dir = join13(this.workRoot(), "snapshots");
      for (const name2 of readdirSync6(dir)) {
        const match = /^(\d{6})\.json$/.exec(name2);
        if (!match) continue;
        if (Number(match[1]) <= currentRevision - SNAPSHOT_KEEP2) rmSync5(join13(dir, name2), { force: true });
      }
    } catch {
    }
  }
  /** Clones/fetches and leaves the working tree exactly at origin/<branch>. */
  async prepare() {
    mkdirSync7(dirname5(this.cacheDir), { recursive: true });
    if (!existsSync12(join13(this.cacheDir, ".git"))) {
      rmSync5(this.cacheDir, { recursive: true, force: true });
      await this.git(["clone", "--no-checkout", "--quiet", "--", this.url, this.cacheDir], { cwd: dirname5(this.cacheDir) });
      this.cloned = true;
    }
    await this.git(["fetch", "--prune", "--quiet", "--", "origin"], { cwd: this.cacheDir });
    const branch = await this.resolveBranch();
    const remoteRef = `refs/remotes/origin/${branch}`;
    const hasRemote = await this.hasRef(remoteRef);
    if (hasRemote) {
      await this.git(["checkout", "-B", branch, "--quiet"], { cwd: this.cacheDir });
      await this.git(["reset", "--hard", "--quiet", remoteRef], { cwd: this.cacheDir });
      await this.git(["clean", "-fd", "--quiet"], { cwd: this.cacheDir });
    } else {
      const hasLocal = await this.hasRef(`refs/heads/${branch}`);
      const headOk = await this.hasCommit();
      if (!headOk || hasLocal) {
        const tmp = `sh-orphan-${Date.now()}`;
        await this.git(["checkout", "--quiet", "--orphan", tmp], { cwd: this.cacheDir });
        try {
          await this.git(["rm", "-rf", "--cached", "--quiet", "--ignore-unmatch", "."], { cwd: this.cacheDir });
        } catch {
        }
        await this.git(["clean", "-fd", "--quiet"], { cwd: this.cacheDir });
        await this.git(["branch", "-M", "--quiet", tmp, branch], { cwd: this.cacheDir });
        await this.git(["checkout", "-B", branch, "--quiet"], { cwd: this.cacheDir });
      }
    }
  }
  async hasRef(ref) {
    const result = await this.git(["show-ref", "--verify", "--quiet", ref], { cwd: this.cacheDir, allowFail: true });
    return result.code === 0;
  }
  async hasCommit() {
    const result = await this.git(["rev-parse", "--verify", "--quiet", "HEAD"], { cwd: this.cacheDir, allowFail: true });
    return result.code === 0;
  }
  async resolveBranch() {
    if (this.branch) return this.branch;
    const sym = await this.git(["symbolic-ref", "--quiet", "--short", "refs/remotes/origin/HEAD"], { cwd: this.cacheDir, allowFail: true });
    if (sym.code === 0 && sym.stdout.trim()) {
      this.branch = sym.stdout.trim().replace(/^origin\//, "");
      return this.branch;
    }
    const ls = await this.git(["ls-remote", "--symref", "origin", "HEAD"], { cwd: this.cacheDir, allowFail: true });
    const match = /^ref:\s+refs\/heads\/(\S+)\s+HEAD/m.exec(ls.stdout);
    if (ls.code === 0 && match) {
      this.branch = match[1];
      return this.branch;
    }
    const branches = await this.git(["for-each-ref", "--format=%(refname:short)", "refs/remotes/origin"], { cwd: this.cacheDir, allowFail: true });
    const names = branches.stdout.split("\n").map((line) => line.trim()).filter((line) => line && line !== "origin" && line !== "origin/HEAD").map((line) => line.replace(/^origin\//, ""));
    this.branch = names.length === 1 ? names[0] : "main";
    return this.branch;
  }
  async identityArgs() {
    const args = [];
    const name2 = await this.git(["config", "--get", "user.name"], { cwd: this.cacheDir, allowFail: true });
    const email = await this.git(["config", "--get", "user.email"], { cwd: this.cacheDir, allowFail: true });
    if (!name2.stdout.trim()) args.push("-c", "user.name=DSH Sync Helper");
    if (!email.stdout.trim()) args.push("-c", "user.email=dsh-sync-helper@users.noreply.github.com");
    return args;
  }
  git(args, options) {
    return new Promise((resolvePromise, reject) => {
      let child;
      try {
        child = spawn2(this.gitBin, args, {
          cwd: options.cwd,
          env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_OPTIONAL_LOCKS: "0", LC_ALL: "C", LANG: "C" },
          stdio: ["ignore", "pipe", "pipe"],
          windowsHide: true
        });
      } catch (error) {
        reject(mapGitSpawnError(error, args));
        return;
      }
      let stdout = "";
      let stderr = "";
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        try {
          child?.kill();
        } catch {
        }
        reject(new StorageError("NETWORK", `git ${args[0]} timed out after ${Math.round(this.timeoutMs / 1e3)}s`));
      }, this.timeoutMs);
      child.stdout?.on("data", (chunk) => {
        stdout += chunk.toString("utf8");
      });
      child.stderr?.on("data", (chunk) => {
        stderr += chunk.toString("utf8");
      });
      child.on("error", (error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(mapGitSpawnError(error, args));
      });
      child.on("close", (code) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        const result = { code: code ?? 1, stdout, stderr };
        if (result.code === 0 || options.allowFail) resolvePromise(result);
        else reject(mapGitFailure(args, sanitizeOutput(`${stderr}
${stdout}`, this.url)));
      });
    });
  }
};
function parseJson(text, what) {
  try {
    return JSON.parse(text);
  } catch {
    throw new StorageError("CORRUPT_SPACE", `sync ${what} is not valid JSON`);
  }
}
function normalizePrefix(input) {
  if (!input) return "";
  const parts = input.replace(/\\/g, "/").split("/").filter((part) => part && part !== ".");
  if (parts.some((part) => part === "..")) throw new StorageError("INVALID_DEST", "destination path must stay inside the repository");
  return parts.join("/");
}
function sanitizeUrl(url) {
  try {
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(url)) {
      const parsed = new URL(url);
      if (parsed.username || parsed.password) {
        parsed.username = "";
        parsed.password = "";
        return parsed.toString().replace(/\/$/, "");
      }
    }
  } catch {
  }
  return url;
}
function sanitizeOutput(text, url) {
  let out = text;
  const cleaned = sanitizeUrl(url);
  if (cleaned !== url) out = out.split(url).join(cleaned);
  out = out.replace(/([a-zA-Z][a-zA-Z0-9+.-]*:\/\/)[^/\s@]+@/g, "$1");
  return out.trim().slice(0, 2e3);
}
function mapGitSpawnError(error, args) {
  const code = error.code;
  if (code === "ENOENT") return new StorageError("GIT_MISSING", "git executable was not found; please install Git and make sure it is on PATH");
  return new StorageError("IO", `cannot run git ${args[0]}: ${error.message}`);
}
function mapGitFailure(args, output) {
  if (/could not read Username|Authentication failed|Repository not found|Permission denied \(publickey\)|HTTP Basic: Access denied|returned error: 40[13]|Invalid username or (token|password)|Support for password authentication was removed/i.test(output)) {
    return new StorageError("AUTH", `git authentication failed: ${output}`);
  }
  if (/Could not resolve host|Unable to access|Connection (was )?reset|timed out|RPC failed|Failed to connect|Could not read from remote repository|TLS|SSL|network/i.test(output)) {
    return new StorageError("NETWORK", `git network error: ${output}`);
  }
  if (/rejected|non-fast-forward|fetch first/i.test(output)) {
    return new StorageError("STALE_REVISION", `git push was rejected: ${output}`);
  }
  return new StorageError("IO", `git ${args[0]} failed: ${output}`);
}

// src/server/engine.ts
var PLUGIN_VERSION = "0.1.0";
var APP_ID = `dsh-sync-helper/${PLUGIN_VERSION}`;
var SYNC_CATEGORY_OF = {
  plugin: "plugins",
  skill: "skills",
  skillState: "skillState",
  mcp: "mcp",
  agent: "agents",
  setting: "settings",
  data: "pluginData",
  credentials: "credentials"
};
function syncCategoryOf(category, item) {
  if (category === "data" && item && (item.meta.source === "memory" || item.meta.source === void 0)) return "memory";
  return SYNC_CATEGORY_OF[category];
}
function isProfileScoped(item) {
  return item.meta.scope === "profile" && typeof item.meta.profile === "string";
}
function snapshotOf(item) {
  const { bytes: _bytes, extraObjects: _extra, json: _json, originPath: _origin, ...rest } = item;
  return rest;
}
function describeDestination(dest) {
  if (!dest) return void 0;
  if (dest.type === "folder") return dest.path;
  return sanitizeUrl(dest.url) + (dest.branch ? ` (${dest.branch})` : "");
}
var SyncEngine = class {
  pathCtx;
  stateStore;
  activeProfile;
  rowEditor;
  cli;
  getPassphrase;
  now;
  chain = Promise.resolve();
  running = false;
  constructor(options) {
    this.pathCtx = options.pathCtx;
    this.stateStore = options.stateStore;
    this.activeProfile = options.activeProfile ?? process.env.DSH_PROFILE?.trim() ?? "desktop";
    this.rowEditor = options.rowEditor ?? new DirectPatchEditor(options.pathCtx);
    this.cli = options.cli;
    this.getPassphrase = options.getPassphrase;
    this.now = options.now ?? (() => /* @__PURE__ */ new Date());
  }
  /* ---------------------------------------------------------------- */
  /* Environment helpers                                              */
  /* ---------------------------------------------------------------- */
  listProfiles() {
    const root = join14(this.pathCtx.dshHome, "profiles");
    try {
      return readdirSync7(root, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync13(join14(root, d.name, "package.json"))).map((d) => d.name).sort();
    } catch {
      return [];
    }
  }
  effectiveProfiles(settings) {
    const existing = this.listProfiles();
    const selected = settings.profiles.filter((p) => existing.includes(p));
    const out = [];
    if (existing.includes(this.activeProfile)) out.push(this.activeProfile);
    for (const p of selected) if (!out.includes(p)) out.push(p);
    if (out.length === 0) out.push(...existing.slice(0, 1));
    return out;
  }
  resolveFolderInput(raw) {
    const trimmed = raw.trim();
    if (trimmed === "~") return homedir2();
    if (trimmed.startsWith("~/") || trimmed.startsWith("~\\")) return join14(homedir2(), trimmed.slice(2));
    if (trimmed.startsWith("$HOME") || trimmed.startsWith("$DSH_HOME") || trimmed.startsWith("${")) return fromPortablePath(trimmed, this.pathCtx);
    return resolve8(trimmed);
  }
  openStorage(dest) {
    if (dest.type === "folder") return new FolderStorage(this.resolveFolderInput(dest.path), { now: this.now });
    if (dest.type === "git") {
      if (!dest.url || !dest.url.trim()) throw new StorageError("INVALID_DEST", "git destination requires a repository URL");
      return new GitStorage(dest, { cacheRoot: join14(this.stateStore.dir, "git-cache"), now: this.now });
    }
    throw new StorageError("INVALID_DEST", "unknown destination type");
  }
  scanLocal(state, profiles, passphrase) {
    return scanLocal({
      pathCtx: this.pathCtx,
      profiles,
      settings: state.settings,
      passphrase: passphrase ?? this.getPassphrase?.() ?? null,
      dataDir: this.stateStore.dir
    });
  }
  applyOptions(state, profiles, passphrase) {
    return {
      pathCtx: this.pathCtx,
      dataDir: this.stateStore.dir,
      profiles,
      activeProfile: this.activeProfile,
      workspaceRoots: state.settings.workspaceRoots,
      rowEditor: this.rowEditor,
      cli: this.cli === void 0 ? resolveDshCli() : this.cli,
      passphrase: passphrase ?? this.getPassphrase?.() ?? null,
      now: this.now
    };
  }
  /* ---------------------------------------------------------------- */
  /* Planning                                                         */
  /* ---------------------------------------------------------------- */
  async prepare(state, storage, manifest, head, opts) {
    const settings = state.settings;
    const key = destinationKey(settings.destination);
    const base = state.baseline && state.baseline.destinationKey === key && head && state.baseline.spaceId === head.spaceId ? state.baseline : void 0;
    const profiles = this.effectiveProfiles(settings);
    const scan = this.scanLocal(state, profiles, opts.passphrase);
    const prefs = state.prefs ?? {};
    const localById = {};
    const ignored = /* @__PURE__ */ new Set();
    for (const item of scan.items) {
      const enabled = settings.categories[syncCategoryOf(item.category, item)] === true;
      if (!enabled || prefs[item.id]?.localOnly) {
        ignored.add(item.id);
        continue;
      }
      localById[item.id] = item;
    }
    const remoteById = {};
    for (const item of head?.items ?? []) {
      const enabled = settings.categories[syncCategoryOf(item.category, item)] === true;
      const profileOk = !isProfileScoped(item) || profiles.includes(String(item.meta.profile));
      if (!enabled || prefs[item.id]?.localOnly || !profileOk) {
        ignored.add(item.id);
        continue;
      }
      remoteById[item.id] = item;
    }
    const baseMap = base?.items;
    const baseForPlan = baseMap ? { ...baseMap } : void 0;
    if (baseForPlan) {
      for (const id of Object.keys(baseForPlan)) {
        if (!localById[id] && !remoteById[id]) {
          const excludedOrLocalOnly = ignored.has(id);
          if (excludedOrLocalOnly) {
            ignored.add(id);
          } else {
            ignored.add(id);
          }
        }
      }
    }
    const vaultEnabled = settings.categories.credentials === true && settings.credentials.enabled === true;
    const passphrase = opts.passphrase ?? this.getPassphrase?.() ?? null;
    const pendingUnlock = [];
    if (vaultEnabled && !passphrase) {
      for (const item of head?.items ?? []) {
        if (item.category === "credentials" && remoteById[item.id]) pendingUnlock.push(item.id);
      }
    }
    const firstConnect = !base;
    const isEmptySpace = head === null;
    const keepLocal = isEmptySpace ? Object.keys(localById) : opts.firstConnectKeepLocal ?? [];
    const plan = computePlan({
      local: Object.fromEntries(Object.values(localById).map((i) => [i.id, { hash: i.hash, category: i.category, name: i.name }])),
      remote: remoteById,
      base: baseForPlan,
      firstConnect,
      firstConnectKeepLocal: keepLocal,
      ignored: [...ignored],
      resolutions: opts.resolutions ?? {},
      pendingUnlock
    });
    return { manifest, head, scan, plan, localById, remoteById, profiles, firstConnect, isEmptySpace, key };
  }
  conflictDetails(plan) {
    const out = {};
    for (const c of plan.conflicts) {
      out[c.id] = {
        ...c.localHash ? { local: `${c.localHash.slice(0, 12)}` } : {},
        ...c.remoteHash ? { remote: `${c.remoteHash.slice(0, 12)}` } : {}
      };
    }
    return out;
  }
  async preview(opts = {}) {
    const state = this.stateStore.load();
    const dest = state.settings.destination;
    if (!dest) throw new StorageError("INVALID_DEST", "No sync destination configured");
    const storage = this.openStorage(dest);
    await storage.refresh?.();
    const manifest = await storage.readManifest();
    const head = await storage.readHead();
    if (manifest && !head || !manifest && head) throw new StorageError("CORRUPT_SPACE", "sync space is incomplete (manifest/head mismatch)");
    const prepared = await this.prepare(state, storage, manifest, head, { passphrase: opts.passphrase });
    return {
      ok: true,
      plan: prepared.plan,
      summary: summarizePlan(prepared.plan),
      details: { conflicts: this.conflictDetails(prepared.plan) },
      space: head ? { spaceId: head.spaceId, revision: head.revision, updatedAt: head.updatedAt } : void 0,
      firstConnect: prepared.firstConnect,
      revisionAtPlan: head?.revision ?? null
    };
  }
  async testDestination(dest) {
    let label = describeDestination(dest) ?? "";
    try {
      const storage = this.openStorage(dest);
      label = dest.type === "folder" ? this.resolveFolderInput(dest.path) : sanitizeUrl(dest.url);
      try {
        await storage.refresh?.();
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return { ok: false, error: message, probe: { reachable: false, label, error: message } };
      }
      const manifest = await storage.readManifest();
      const head = await storage.readHead();
      if (manifest && !head || !manifest && head) {
        const message = "sync space is incomplete (manifest/head mismatch)";
        return { ok: false, error: message, probe: { reachable: true, label, error: message } };
      }
      const exists = dest.type === "folder" ? existsSync13(this.resolveFolderInput(dest.path)) : true;
      return {
        ok: true,
        probe: {
          reachable: true,
          empty: head === null,
          spaceId: head?.spaceId ?? manifest?.spaceId,
          revision: head?.revision,
          items: head?.items.length ?? 0,
          updatedAt: head?.updatedAt,
          label,
          exists,
          branch: dest.type === "git" ? dest.branch ?? "main" : void 0
        }
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return { ok: false, error: message, probe: { reachable: false, label, error: message } };
    }
  }
  /* ---------------------------------------------------------------- */
  /* Sync                                                             */
  /* ---------------------------------------------------------------- */
  sync(opts = {}) {
    const run = this.chain.then(
      () => this.doSync(opts),
      () => this.doSync(opts)
    );
    this.chain = run.catch(() => void 0);
    return run;
  }
  async doSync(opts) {
    this.running = true;
    const trigger = opts.trigger ?? "manual";
    const state = this.stateStore.load();
    const dest = state.settings.destination;
    const destLabel = describeDestination(dest);
    const saveRecord = (rec) => {
      const record = {
        id: randomUUID2(),
        at: this.now().toISOString(),
        trigger,
        destinationLabel: destLabel,
        ...rec
      };
      state.history.push(record);
      if (state.history.length > HISTORY_LIMIT) state.history = state.history.slice(-HISTORY_LIMIT);
      this.stateStore.save(state);
      return record;
    };
    const fail = (code, error, extra = {}) => {
      const record = saveRecord({ ok: false, error, code: void 0, summaryKey: "failed", pushed: 0, pulled: 0, conflicts: 0, skipped: 0 });
      void record;
      return { ok: false, code, error, ...extra };
    };
    if (!dest) return fail("NO_DESTINATION", "No sync destination configured");
    const key = destinationKey(dest);
    try {
      const storage = this.openStorage(dest);
      await storage.refresh?.();
      const manifest = await storage.readManifest();
      const head = await storage.readHead();
      if (manifest && !head || !manifest && head) throw new StorageError("CORRUPT_SPACE", "sync space is incomplete (manifest/head mismatch)");
      const prepared = await this.prepare(state, storage, manifest, head, opts);
      const { plan, localById, remoteById, profiles, firstConnect } = prepared;
      const summary = summarizePlan(plan);
      const applyOpts = this.applyOptions(state, profiles, opts.passphrase);
      const pulledIds = [];
      const pushedIds = [];
      const manual = [];
      const errors = [];
      let needsRestart = false;
      const pullOne = async (id) => {
        const item = remoteById[id];
        if (!item) return false;
        try {
          if (opts.lowRiskOnly && item.category === "plugin") {
            manual.push({ id, name: item.name, reason: "auto-needs-confirmation", hint: "Installing or upgrading a plugin needs confirmation \u2014 run a manual sync." });
            return false;
          }
          const bytes = await storage.readObject(item.blob.hash);
          if (!bytes) {
            errors.push(`${id}: object ${item.blob.hash.slice(0, 12)}\u2026 is missing from the sync space`);
            return false;
          }
          if (sha256Hex(bytes) !== item.blob.hash) {
            errors.push(`${id}: object content does not match its hash`);
            return false;
          }
          const aux = {};
          if (item.category === "plugin") {
            try {
              const descriptor = JSON.parse(bytes.toString("utf8"));
              const tHash = descriptor?.tarball?.hash;
              if (typeof tHash === "string" && tHash) {
                const tar = await storage.readObject(tHash);
                if (tar) aux[tHash] = tar;
                else errors.push(`${id}: embedded plugin archive is missing from the sync space`);
              }
            } catch {
            }
          }
          let bytesToApply = bytes;
          const overrides = state.prefs[id]?.fieldOverrides;
          if (overrides && Object.keys(overrides).length > 0 && (item.category === "mcp" || item.category === "agent" || item.category === "setting")) {
            try {
              const obj = JSON.parse(bytes.toString("utf8"));
              if (obj && typeof obj === "object" && obj.config && typeof obj.config === "object") {
                const merged = { ...obj.config };
                for (const [key2, value] of Object.entries(overrides)) merged[key2] = value;
                obj.config = merged;
                bytesToApply = Buffer.from(JSON.stringify(obj), "utf8");
              }
            } catch {
            }
          }
          const outcome = await applyPulledItem(item, bytesToApply, aux, applyOpts);
          if (outcome.status === "applied") {
            pulledIds.push(id);
            if (item.category === "plugin" || item.category === "skillState") needsRestart = true;
            return true;
          }
          if (outcome.status === "manual") {
            manual.push({ id, name: item.name, reason: outcome.reason, hint: outcome.hint });
          } else {
            errors.push(`${id}: ${outcome.message}`);
          }
        } catch (error) {
          errors.push(`${id}: ${error.message}`);
        }
        return false;
      };
      for (const id of plan.pull) await pullOne(id);
      const siblingItems = {};
      for (const id of plan.both) {
        const local = localById[id];
        const rid = local ? siblingSkillId(id, local.hash) : null;
        if (!local || !rid) {
          errors.push(`${id}: cannot keep both versions (not a skill or missing local copy)`);
          continue;
        }
        const siblingName = `${local.name}-local-${local.hash.slice(0, 6)}`;
        const sibling = {
          id: rid,
          category: local.category,
          name: siblingName,
          hash: local.hash,
          blob: { hash: local.hash, size: local.bytes.length },
          meta: { ...local.meta, siblingOf: id }
        };
        try {
          const outcome = await applyPulledItem(sibling, local.bytes, {}, applyOpts);
          if (outcome.status !== "applied") {
            const why = outcome.status === "manual" ? outcome.reason : outcome.message;
            manual.push({ id, name: local.name, reason: "keep-both-failed", hint: `Could not save the local copy as ${siblingName}: ${why}` });
            continue;
          }
          siblingItems[id] = sibling;
          const remoteOk = await pullOne(id);
          if (!remoteOk) {
            manual.push({ id, name: local.name, reason: "keep-both-partial", hint: `The local copy was saved as ${siblingName}; the remote version was not applied.` });
          }
        } catch (error) {
          manual.push({ id, name: local.name, reason: "keep-both-failed", hint: error.message });
        }
      }
      const removedLocalIds = [];
      for (const id of plan.removeLocal) {
        const item = localById[id] ?? remoteById[id];
        if (!item) continue;
        const outcome = await removeLocalItem(item, applyOpts);
        if (outcome.status === "applied") removedLocalIds.push(id);
        else if (outcome.status === "manual") manual.push({ id, name: item.name, reason: outcome.reason, hint: outcome.hint });
        else errors.push(`${id}: ${outcome.message}`);
      }
      const items = /* @__PURE__ */ new Map();
      for (const item of head?.items ?? []) items.set(item.id, item);
      const objects = [];
      const addObject = (bytes, hash) => {
        if (!objects.some((o) => o.hash === hash)) objects.push({ hash, bytes });
      };
      for (const id of plan.push) {
        const local = localById[id];
        if (!local) continue;
        items.set(id, snapshotOf(local));
        addObject(local.bytes, local.hash);
        for (const extra of local.extraObjects ?? []) addObject(extra.bytes, extra.hash);
        pushedIds.push(id);
      }
      for (const sibling of Object.values(siblingItems)) {
        items.set(sibling.id, sibling);
        const local = localById[sibling.meta.siblingOf];
        if (local) {
          addObject(local.bytes, local.hash);
          for (const extra of local.extraObjects ?? []) addObject(extra.bytes, extra.hash);
        }
        pushedIds.push(sibling.id);
      }
      for (const id of plan.removeRemote) {
        items.delete(id);
        pushedIds.push(`${id} (removed from space)`);
      }
      const mutated = plan.push.length > 0 || plan.removeRemote.length > 0 || Object.keys(siblingItems).length > 0;
      let finalHead = head;
      if (mutated) {
        const nowIso2 = this.now().toISOString();
        const spaceId = head?.spaceId ?? randomUUID2();
        const nextHead = {
          format: FORMAT_VERSION,
          kind: "dsh-sync-head",
          spaceId,
          revision: (head?.revision ?? 0) + 1,
          updatedAt: nowIso2,
          updatedBy: state.deviceName,
          generator: APP_ID,
          items: [...items.values()].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
        };
        const newManifest = head ? void 0 : { format: FORMAT_VERSION, kind: "dsh-sync-space", spaceId, createdAt: nowIso2, createdBy: state.deviceName, app: APP_ID };
        try {
          const committed = await storage.commit({
            expectedRevision: head?.revision ?? null,
            head: nextHead,
            objects,
            manifest: newManifest,
            message: `sync: pull ${pulledIds.length}, push ${plan.push.length + Object.keys(siblingItems).length}, remove ${plan.removeRemote.length}`
          });
          finalHead = committed.head;
        } catch (error) {
          const code = error instanceof StorageError ? error.code : "COMMIT_FAILED";
          const message = code === "STALE_REVISION" ? "The sync space was updated by another computer. Preview again to merge the new changes." : error.message;
          const record2 = saveRecord({ ok: false, error: message, summaryKey: "failed", pushed: 0, pulled: pulledIds.length, conflicts: plan.conflicts.length, skipped: manual.length, revision: head?.revision });
          return { ok: false, code, error: message, plan, summary, pushed: [], pulled: pulledIds, manual, revision: head?.revision, record: record2 };
        }
      }
      const nowIso = this.now().toISOString();
      const baseItems = { ...state.baseline && state.baseline.destinationKey === key ? state.baseline.items : {} };
      const sameSpace = state.baseline && state.baseline.destinationKey === key && finalHead && state.baseline.spaceId === finalHead.spaceId;
      const baseOut = sameSpace ? baseItems : {};
      for (const id of plan.pull) {
        if (pulledIds.includes(id)) baseOut[id] = remoteById[id].hash;
      }
      for (const id of plan.both) {
        const sib = siblingItems[id];
        const r = remoteById[id];
        if (sib && pulledIds.includes(id) && r) {
          baseOut[id] = r.hash;
          baseOut[sib.id] = sib.hash;
        }
      }
      for (const id of plan.push) {
        if (pushedIds.includes(id)) baseOut[id] = localById[id].hash;
      }
      for (const id of plan.removeRemote) delete baseOut[id];
      for (const id of plan.dropBaseline) delete baseOut[id];
      for (const id of removedLocalIds) delete baseOut[id];
      for (const id of plan.inSync) {
        const l = localById[id];
        if (l) baseOut[id] = l.hash;
      }
      if (finalHead) {
        const headIds = new Set(finalHead.items.map((i) => i.id));
        for (const id of Object.keys(baseOut)) {
          if (headIds.has(id)) continue;
          const tracked = plan.remoteRemoved.includes(id) || plan.conflicts.some((c) => c.id === id);
          if (!tracked && !plan.ignored.includes(id)) delete baseOut[id];
        }
      }
      let baseline;
      if (finalHead) {
        baseline = {
          destinationKey: key,
          spaceId: finalHead.spaceId,
          revision: finalHead.revision,
          syncedAt: nowIso,
          items: baseOut
        };
        state.baseline = baseline;
      }
      if (prepared.firstConnect && !prepared.isEmptySpace) {
        for (const id of plan.firstConnectCandidates) {
          if ((opts.firstConnectKeepLocal ?? []).includes(id)) continue;
          state.prefs[id] = { ...state.prefs[id] ?? {}, localOnly: true };
        }
      }
      const ok = errors.length === 0;
      const skipped = plan.firstConnectCandidates.length + plan.localMissing.length + plan.remoteRemoved.length + plan.pendingUnlock.length;
      const summaryKey = !ok ? "partial" : plan.conflicts.length > 0 ? "conflicts" : manual.length > 0 ? "manual" : pushedIds.length + pulledIds.length === 0 ? "up-to-date" : "synced";
      const record = {
        id: randomUUID2(),
        at: nowIso,
        trigger,
        ok,
        summaryKey,
        pushed: pushedIds.length,
        pulled: pulledIds.length,
        conflicts: plan.conflicts.length,
        skipped,
        destinationLabel: destLabel,
        revision: finalHead?.revision ?? 0,
        ...ok ? {} : { error: errors.join("; ") }
      };
      state.history.push(record);
      if (state.history.length > HISTORY_LIMIT) state.history = state.history.slice(-HISTORY_LIMIT);
      this.stateStore.save(state);
      return {
        ok,
        plan,
        summary,
        pushed: pushedIds,
        pulled: pulledIds,
        manual,
        revision: finalHead?.revision ?? 0,
        ...ok ? {} : { error: errors.join("; "), code: "PARTIAL" },
        needsRestart,
        record
      };
    } catch (error) {
      const code = error instanceof StorageError ? error.code : "SYNC_FAILED";
      const message = error instanceof Error ? error.message : String(error);
      return fail(code, message);
    } finally {
      this.running = false;
    }
  }
};

// src/server/index.ts
var name = "dsh-sync-helper";
var inject = [];
var ROUTE_BASE = "/dsh-sync-helper";
var MAX_BODY = 64 * 1024;
var CSRF_HEADER = "x-dsh-sync-helper";
function sendJson(res, status, payload) {
  const text = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  res.setHeader("x-content-type-options", "nosniff");
  res.end(text);
}
function readJsonBody(req) {
  return new Promise((resolveBody, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error("request body is too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      const text = Buffer.concat(chunks).toString("utf8").trim();
      if (!text) {
        resolveBody({});
        return;
      }
      try {
        const parsed = JSON.parse(text);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) resolveBody(parsed);
        else reject(new Error("request body must be a JSON object"));
      } catch {
        reject(new Error("request body is not valid JSON"));
      }
    });
    req.on("error", reject);
  });
}
function isRecord2(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function hostOf(url) {
  if (!url) return null;
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
}
function allowed(req, write) {
  const host = (req.headers.host ?? "").toLowerCase();
  const hostname2 = host.replace(/:\d+$/, "");
  if (!["127.0.0.1", "localhost", "[::1]", "::1"].includes(hostname2)) return false;
  const remote = req.socket.remoteAddress ?? "";
  if (remote && !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(remote)) return false;
  const site = String(req.headers["sec-fetch-site"] ?? "");
  if (site === "cross-site") return false;
  const origin = hostOf(req.headers.origin);
  if (origin && origin !== hostname2.replace(/^\[|\]$/g, "") && origin !== "localhost") return false;
  if (write) {
    if (String(req.headers[CSRF_HEADER] ?? "") !== "1") return false;
    const type2 = String(req.headers["content-type"] ?? "");
    if (!type2.toLowerCase().includes("application/json")) return false;
  }
  return true;
}
function effectiveProfilesList(engine) {
  const state = engine.stateStore.load();
  return { profiles: engine.effectiveProfiles(state.settings), settings: state.settings };
}
function buildInventory(st) {
  const state = st.store.load();
  const profiles = st.engine.effectiveProfiles(state.settings);
  const scan = st.engine.scanLocal(state, profiles);
  return scan.items.map((item) => ({
    id: item.id,
    category: item.category,
    name: item.name,
    hash: item.hash,
    size: item.bytes.length,
    meta: item.meta,
    localOnly: state.prefs[item.id]?.localOnly === true,
    fieldOverrides: state.prefs[item.id]?.fieldOverrides ?? {},
    origin: "local",
    localHash: item.hash,
    originPath: item.originPath
  })).sort((a, b) => a.category === b.category ? a.name.localeCompare(b.name) : a.category.localeCompare(b.category));
}
function computeNextRun(state, now, lastAttemptAt) {
  const auto = state.settings.autoSync;
  if (!auto.enabled || !state.settings.destination) return null;
  const candidates = [];
  const last = lastAttemptAt ? Date.parse(lastAttemptAt) : NaN;
  if (auto.everyMinutes && auto.everyMinutes >= 1) {
    const base = Number.isFinite(last) ? last : now.getTime();
    candidates.push(base + auto.everyMinutes * 6e4);
  }
  for (const time of auto.dailyTimes) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(time);
    if (!m) continue;
    const next = new Date(now);
    next.setHours(Number(m[1]), Number(m[2]), 0, 0);
    if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1);
    if (Number.isFinite(last) && last >= next.getTime() - 2 * 6e4 && last <= next.getTime() + 6e4) next.setDate(next.getDate() + 1);
    candidates.push(next.getTime());
  }
  if (candidates.length === 0) return null;
  return new Date(Math.min(...candidates)).toISOString();
}
function autoDue(state, now, lastAttemptAt) {
  const auto = state.settings.autoSync;
  if (!auto.enabled || !state.settings.destination) return false;
  const last = lastAttemptAt ? Date.parse(lastAttemptAt) : NaN;
  const nowMs = now.getTime();
  if (auto.everyMinutes && auto.everyMinutes >= 1) {
    if (!Number.isFinite(last) || nowMs - last >= auto.everyMinutes * 6e4) return true;
  }
  for (const time of auto.dailyTimes) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(time);
    if (!m) continue;
    const slot = new Date(now);
    slot.setHours(Number(m[1]), Number(m[2]), 0, 0);
    if (nowMs >= slot.getTime() && nowMs <= slot.getTime() + 2 * 6e4) {
      if (!Number.isFinite(last) || last < slot.getTime()) return true;
    }
  }
  return false;
}
function apply(ctx, _config = {}) {
  const host = ctx;
  const pathCtx = resolvePathContext();
  let activeProfile = process.env.DSH_PROFILE?.trim() || "desktop";
  try {
    const profileCtx = host.get?.("profileContext");
    if (profileCtx) activeProfile = profileCtx.profile ?? profileCtx.name ?? profileCtx.id ?? activeProfile;
  } catch {
  }
  const dataDir = join15(pathCtx.dshHome, "data", "dsh-sync-helper");
  const store = new StateStore(dataDir);
  const engine = new SyncEngine({
    pathCtx,
    stateStore: store,
    activeProfile,
    getPassphrase: () => st.passphrase
  });
  const st = {
    pathCtx,
    store,
    engine,
    activeProfile,
    passphrase: null,
    lastAutoAttemptAt: null,
    timer: null
  };
  const runAuto = async (trigger) => {
    const state = st.store.load();
    if (!state.settings.autoSync.enabled || !state.settings.destination) return;
    if (engine.running) return;
    if (!state.baseline) return;
    if (!state.settings.autoSync.autoApplyLowRisk) return;
    st.lastAutoAttemptAt = (/* @__PURE__ */ new Date()).toISOString();
    try {
      await engine.sync({ trigger, lowRiskOnly: true });
    } catch {
    }
  };
  const tick = () => {
    const state = st.store.load();
    if (autoDue(state, /* @__PURE__ */ new Date(), st.lastAutoAttemptAt)) void runAuto("auto");
  };
  const buildRoute = (method, path, handler) => {
    return {
      kind: "exact",
      path: `${ROUTE_BASE}${path}`,
      handler: async (req, res) => {
        const write = method === "POST";
        try {
          if (!allowed(req, write)) {
            sendJson(res, 403, { ok: false, error: "forbidden" });
            return;
          }
          if ((req.method ?? "GET").toUpperCase() !== method) {
            res.setHeader("allow", method);
            sendJson(res, 405, { ok: false, error: "method not allowed" });
            return;
          }
          const url = new URL(req.url ?? "/", "http://127.0.0.1");
          let body = {};
          if (write) {
            try {
              body = await readJsonBody(req);
            } catch (error) {
              sendJson(res, 400, { ok: false, error: error.message });
              return;
            }
          }
          const result = await handler({ body, url, req, res });
          if (!res.writableEnded) sendJson(res, 200, result);
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          const code = error.code ?? "INTERNAL";
          if (!res.writableEnded) sendJson(res, code === "CORRUPT_SPACE" || code === "INVALID_DEST" ? 400 : 500, { ok: false, code, error: message });
        }
      }
    };
  };
  const routes = [];
  const add = (method, path, handler) => {
    routes.push(buildRoute(method, path, handler));
  };
  add("GET", "/status", async () => {
    const state = st.store.load();
    const { profiles } = effectiveProfilesList(engine);
    const vaultEnabled = state.settings.categories.credentials === true && state.settings.credentials.enabled === true;
    const lastSync = state.history.length > 0 ? state.history[state.history.length - 1] : void 0;
    const localHasSecrets = collectSecretFiles(pathCtx).length > 0;
    const pendingUnlock = vaultEnabled && st.passphrase === null && localHasSecrets && state.baseline !== void 0;
    const status = {
      ok: true,
      version: PLUGIN_VERSION,
      device: { id: state.deviceId, name: state.deviceName, platform: `${process.platform}-${process.arch}` },
      dsh: { home: pathCtx.dshHome, activeProfile },
      profiles,
      settings: state.settings,
      state: {
        hasBaseline: Boolean(state.baseline),
        ...state.baseline ? { baseline: { spaceId: state.baseline.spaceId, revision: state.baseline.revision, syncedAt: state.baseline.syncedAt, destinationKey: state.baseline.destinationKey } } : {},
        ...lastSync ? { lastSync } : {},
        running: engine.running,
        nextRunAt: computeNextRun(state, /* @__PURE__ */ new Date(), st.lastAutoAttemptAt),
        lastError: lastSync && !lastSync.ok ? lastSync.error ?? null : null,
        pendingUnlock,
        vault: { exists: vaultEnabled, unlocked: st.passphrase !== null }
      },
      generatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    return status;
  });
  add("GET", "/inventory", () => {
    const state = st.store.load();
    const { profiles } = effectiveProfilesList(engine);
    const scan = scanLocal({ pathCtx, profiles, settings: state.settings, passphrase: st.passphrase, dataDir });
    const items = buildInventory(st);
    return { ok: true, items, counts: scan.counts, issues: scan.issues };
  });
  add("GET", "/history", () => {
    const state = st.store.load();
    return { ok: true, history: state.history };
  });
  add("POST", "/settings", ({ body }) => {
    const current = st.store.load();
    const next = normalizeState({ ...current, settings: { ...current.settings, ...isRecord2(body.settings) ? body.settings : body } }, () => /* @__PURE__ */ new Date());
    next.deviceId = current.deviceId;
    next.deviceName = current.deviceName;
    next.createdAt = current.createdAt;
    next.baseline = current.baseline;
    next.prefs = current.prefs;
    st.store.save(next);
    return { ok: true, settings: next.settings };
  });
  add("POST", "/destination/test", async ({ body }) => {
    const destination = normalizeDestination(body.destination);
    if (!destination) return { ok: false, error: "invalid destination" };
    return engine.testDestination(destination);
  });
  add("GET", "/plan", async () => {
    try {
      return await engine.preview({ passphrase: st.passphrase });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const code = error.code ?? "PREVIEW_FAILED";
      return { ok: false, code, error: message };
    }
  });
  add("POST", "/sync", async ({ body }) => {
    const trigger = body.trigger === "auto" ? "auto" : "manual";
    const resolutions = {};
    if (isRecord2(body.resolutions)) {
      const allowedChoices = ["local", "remote", "both", "restore", "remove-local", "remove-remote", "keep-local-only"];
      for (const [id, choice] of Object.entries(body.resolutions)) {
        if (typeof choice === "string" && allowedChoices.includes(choice)) resolutions[id] = choice;
      }
    }
    const keepLocal = Array.isArray(body.firstConnectKeepLocal) ? body.firstConnectKeepLocal.filter((v) => typeof v === "string") : void 0;
    return engine.sync({ trigger, resolutions, firstConnectKeepLocal: keepLocal, passphrase: st.passphrase });
  });
  add("POST", "/items/update", ({ body }) => {
    const id = typeof body.id === "string" ? body.id : "";
    if (!id || id.length > 512) return { ok: false, error: "invalid item id" };
    const state = st.store.load();
    const prefs = { ...state.prefs[id] ?? {} };
    if (typeof body.localOnly === "boolean") {
      if (body.localOnly) prefs.localOnly = true;
      else delete prefs.localOnly;
    }
    if (isRecord2(body.fieldOverrides)) prefs.fieldOverrides = body.fieldOverrides;
    else if (body.fieldOverrides === null) delete prefs.fieldOverrides;
    if (Object.keys(prefs).length === 0) delete state.prefs[id];
    else state.prefs[id] = prefs;
    st.store.save(state);
    return { ok: true, prefs: state.prefs[id] ?? {} };
  });
  add("POST", "/vault/unlock", async ({ body }) => {
    const passphrase = typeof body.passphrase === "string" ? body.passphrase : "";
    if (!passphrase) return { ok: false, error: "passphrase is required" };
    const cached = readVaultCache(dataDir);
    if (cached) {
      try {
        decryptVault(cached.envelope, passphrase);
      } catch {
        await new Promise((r) => setTimeout(r, 400));
        return { ok: false, error: "wrong passphrase" };
      }
    }
    st.passphrase = passphrase;
    return { ok: true, unlocked: true };
  });
  add("POST", "/vault/lock", () => {
    st.passphrase = null;
    return { ok: true, unlocked: false };
  });
  add("POST", "/device", ({ body }) => {
    const name2 = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
    if (!name2) return { ok: false, error: "device name is required" };
    const state = st.store.load();
    state.deviceName = name2;
    st.store.save(state);
    return { ok: true, name: name2 };
  });
  add("POST", "/auto/run", async () => {
    const state = st.store.load();
    if (!state.settings.autoSync.enabled) return { ok: false, error: "auto sync is disabled" };
    await runAuto("auto");
    const after = st.store.load();
    const last = after.history[after.history.length - 1];
    return { ok: true, record: last };
  });
  if (typeof host.inject === "function") {
    host.inject(["webServer"], (scope) => {
      scope.effect(() => {
        const disposers = routes.map((route) => scope.webServer.register(route));
        return () => {
          for (const dispose of disposers) {
            try {
              dispose();
            } catch {
            }
          }
        };
      }, "dsh-sync-helper: routes");
    });
  }
  host.effect(() => {
    const startup = setTimeout(() => {
      const state = st.store.load();
      if (state.settings.autoSync.enabled && state.settings.autoSync.onStartup) void runAuto("startup");
    }, 6e3);
    st.timer = setInterval(tick, 2e4);
    if (typeof st.timer.unref === "function") st.timer.unref();
    return () => {
      clearTimeout(startup);
      if (st.timer) clearInterval(st.timer);
      st.timer = null;
      const state = st.store.load();
      if (state.settings.autoSync.enabled && state.settings.autoSync.onExit && state.baseline) {
        void engine.sync({ trigger: "exit", lowRiskOnly: true }).catch(() => void 0);
      }
    };
  }, "dsh-sync-helper: scheduler");
}
export {
  apply,
  inject,
  name
};
//# sourceMappingURL=index.js.map
