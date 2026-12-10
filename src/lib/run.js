import { createContext, useContext } from "react";

export const RunContext = createContext({ runId: null, runs: [], user: null });
export const useRun = () => useContext(RunContext);
