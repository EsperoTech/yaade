const __internalLogs = [];
let __internalError = null;
console = null;
let __callback = function() {}

function registerCallback(callback) {
    __callback = callback;
}

async function __doCallback(resString) {
    const res = JSON.parse(resString);
    try {
        await __callback(res);
    } finally {
        __continuation.resume();
    }
}

function __getInternalLogs() {
    return JSON.stringify(__internalLogs);
}

function log(...messages) {
    const time = Date.now();
    __internalLogs.push({
        time,
        message: messages?.join(' ')
    });
}

async function exec(requestId, envName) {
    return new Promise((resolve, reject) => {
        __exec.exec(requestId, envName).onComplete((result, error) => {
              if (error) {
                  reject(error);
              } else {
                  resolve(result);
              }
          });
    });
}

(async function() {
try {
    // ------- THE SCRIPT -------
    %s
    // --------------------------
    await jasmine.getEnv().execute();
} catch (e) {
    // exec() rejects with a string. Without this a script whose request does not exist
    // counted as passed.
    __internalError = String(e?.message ?? e);
} finally {
    __continuation.resume();
}
})();
