/** What has happened so far. Everything the story shows follows from these. */
export interface Flags {
  loggedIn: boolean; sourceRead: boolean; imported: boolean; launched: boolean; expanded: boolean; tidied: boolean
  /** Years on. Nothing leads here but staying with her page, or reloading it, long after there is any reason to. */
  later: boolean
  credit: null | 'help' | 'left'
}
export const stageOf = (f: Flags) => f.later ? 6 : f.tidied ? 5 : f.expanded ? 4 : f.launched ? 3 : f.sourceRead ? 2 : f.imported ? 1 : 0
