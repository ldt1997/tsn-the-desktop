/** What has happened so far. Everything the story shows follows from these. */
export interface Flags {
  loggedIn: boolean; sourceRead: boolean; imported: boolean; launched: boolean; expanded: boolean
  credit: null | 'help' | 'left'
}
export const stageOf = (f: Flags) => f.expanded ? 4 : f.launched ? 3 : f.sourceRead ? 2 : f.imported ? 1 : 0
