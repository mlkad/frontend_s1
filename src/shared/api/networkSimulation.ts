export interface NetworkSimulation {
  latencyMs: number
  failureRate: number
}

const state: NetworkSimulation = { latencyMs: 600, failureRate: 0 }

export const networkSimulation = {
  get: (): NetworkSimulation => ({ ...state }),
  set: (patch: Partial<NetworkSimulation>): void => {
    Object.assign(state, patch)
  },
}
