import { createContext, useContext } from "react";

export const LIVE = "__live__"; // run selector value: follow the newest run being received
export const RunContext = createContext({ runId: null, runs: [], user: null, live: false });
export const useRun = () => useContext(RunContext);
