import {database} from "./client";
import {normalizeProjectPath, validateProjectFiles} from "../features/projects/pathSafety";

export type MessageStatus = "streaming" | "complete" | "cancelled" | "failed";
const createId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const timestamp = () => new Date().toISOString();

export async function createConversation(title = "New conversation") {
  const db = await database();
  const id = createId();
  const now = timestamp();
  await db.runAsync("INSERT INTO conversations(id,title,created_at,updated_at) VALUES(?,?,?,?)", [id, title, now, now]);
  return id;
}

export async function listConversations() {
  return (await database()).getAllAsync<any>("SELECT * FROM conversations ORDER BY updated_at DESC");
}

export async function searchConversations(query: string) {
  const value = "%" + query.trim() + "%";
  return (await database()).getAllAsync<any>(
    "SELECT DISTINCT c.* FROM conversations c LEFT JOIN messages m ON m.conversation_id=c.id WHERE c.title LIKE ? OR m.content LIKE ? ORDER BY c.updated_at DESC",
    [value, value],
  );
}

export async function renameConversation(id: string, title: string) {
  await (await database()).runAsync("UPDATE conversations SET title=?, updated_at=? WHERE id=?", [title.trim(), timestamp(), id]);
}

export async function deleteConversation(id: string) {
  const db = await database();
  await db.withTransactionAsync(async () => {
    await db.runAsync("DELETE FROM messages WHERE conversation_id=?", [id]);
    await db.runAsync("DELETE FROM usage_records WHERE conversation_id=?", [id]);
    await db.runAsync("DELETE FROM task_runs WHERE conversation_id=?", [id]);
    await db.runAsync("DELETE FROM conversations WHERE id=?", [id]);
  });
}

export async function getMessages(id: string) {
  return (await database()).getAllAsync<any>("SELECT * FROM messages WHERE conversation_id=? ORDER BY created_at", [id]);
}

export async function addMessage(
  conversationId: string,
  role: string,
  content: string,
  options: {status?: MessageStatus; provider?: string; model?: string} = {},
) {
  const db = await database();
  const id = createId();
  const now = timestamp();
  await db.runAsync(
    "INSERT INTO messages(id,conversation_id,role,content,created_at,status,provider,model) VALUES(?,?,?,?,?,?,?,?)",
    [id, conversationId, role, content, now, options.status ?? "complete", options.provider ?? null, options.model ?? null],
  );
  await db.runAsync("UPDATE conversations SET updated_at=? WHERE id=?", [now, conversationId]);
  return {id, conversation_id:conversationId, role, content, created_at:now, status:options.status ?? "complete", provider:options.provider ?? null, model:options.model ?? null};
}

export async function updateMessage(
  id: string,
  values: {content: string; status: MessageStatus; provider?: string; model?: string; usage?: unknown},
) {
  await (await database()).runAsync(
    "UPDATE messages SET content=?,status=?,provider=?,model=?,usage_json=? WHERE id=?",
    [values.content, values.status, values.provider ?? null, values.model ?? null, values.usage ? JSON.stringify(values.usage) : null, id],
  );
}

export async function createProject(name: string) {
  const db = await database();
  const id = createId();
  const now = timestamp();
  await db.runAsync("INSERT INTO projects(id,name,created_at,updated_at) VALUES(?,?,?,?)", [id, name.trim(), now, now]);
  return id;
}

export async function createProjectWithFiles(name: string, inputFiles: Array<{path: unknown; content: unknown}>, projectType = "website") {
  const files = validateProjectFiles(inputFiles);
  const db = await database();
  const id = createId();
  const now = timestamp();
  await db.withTransactionAsync(async () => {
    await db.runAsync("INSERT INTO projects(id,name,created_at,updated_at,project_type) VALUES(?,?,?,?,?)", [id, name.trim(), now, now, projectType]);
    for (const file of files) {
      await db.runAsync("INSERT INTO project_files(id,project_id,path,content,updated_at) VALUES(?,?,?,?,?)", [createId(), id, file.path, file.content, now]);
    }
  });
  return id;
}

export async function listProjects() {
  return (await database()).getAllAsync<any>("SELECT * FROM projects ORDER BY updated_at DESC");
}

export async function searchProjects(query: string) {
  return (await database()).getAllAsync<any>(
    "SELECT * FROM projects WHERE name LIKE ? OR summary LIKE ? ORDER BY updated_at DESC",
    ["%" + query.trim() + "%", "%" + query.trim() + "%"],
  );
}

export async function getProject(id: string) {
  return (await database()).getFirstAsync<any>("SELECT * FROM projects WHERE id=?", [id]);
}

export async function renameProject(id: string, name: string) {
  const value = name.trim();
  if (!value) throw new Error("A project name is required.");
  await (await database()).runAsync("UPDATE projects SET name=?,updated_at=? WHERE id=?", [value.slice(0, 100), timestamp(), id]);
}

export async function duplicateProject(id: string) {
  const project = await getProject(id);
  if (!project) throw new Error("Project not found.");
  const files = await getProjectFiles(id);
  return createProjectWithFiles(project.name + " copy", files.map((file) => ({path:file.path,content:file.content})), project.project_type ?? "project");
}

export async function getProjectFiles(id: string) {
  return (await database()).getAllAsync<any>("SELECT * FROM project_files WHERE project_id=? ORDER BY path", [id]);
}

export async function searchProjectFiles(id: string, query: string) {
  return (await database()).getAllAsync<any>(
    "SELECT * FROM project_files WHERE project_id=? AND (path LIKE ? OR content LIKE ?) ORDER BY path",
    [id, "%" + query.trim() + "%", "%" + query.trim() + "%"],
  );
}

export async function saveProjectFile(projectId: string, inputPath: string, content: string, reason = "edit") {
  const path = normalizeProjectPath(inputPath);
  const bytes = new TextEncoder().encode(content).length;
  if (bytes > 128 * 1024) throw new Error("Files must be 128 KB or smaller.");
  const db = await database();
  const now = timestamp();
  await db.withTransactionAsync(async () => {
    const previous = await db.getFirstAsync<{content:string}>(
      "SELECT content FROM project_files WHERE project_id=? AND path=?",
      [projectId, path],
    );
    if (previous && previous.content !== content) {
      await db.runAsync(
        "INSERT INTO file_versions(id,project_id,path,content,reason,created_at) VALUES(?,?,?,?,?,?)",
        [createId(), projectId, path, previous.content, reason, now],
      );
    }
    await db.runAsync(
      "INSERT INTO project_files(id,project_id,path,content,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(project_id,path) DO UPDATE SET content=excluded.content,updated_at=excluded.updated_at",
      [createId(), projectId, path, content, now],
    );
    await db.runAsync("UPDATE projects SET updated_at=? WHERE id=?", [now, projectId]);
  });
}

export async function renameProjectFile(projectId: string, oldInput: string, newInput: string) {
  const oldPath = normalizeProjectPath(oldInput);
  const newPath = normalizeProjectPath(newInput);
  if (oldPath === newPath) return;
  const db = await database();
  const now = timestamp();
  await db.withTransactionAsync(async () => {
    const file = await db.getFirstAsync<{content:string}>("SELECT content FROM project_files WHERE project_id=? AND path=?", [projectId, oldPath]);
    if (!file) throw new Error("File not found.");
    const exists = await db.getFirstAsync<{id:string}>("SELECT id FROM project_files WHERE project_id=? AND path=?", [projectId, newPath]);
    if (exists) throw new Error("A file already exists at that path.");
    await db.runAsync("INSERT INTO file_versions(id,project_id,path,content,reason,created_at) VALUES(?,?,?,?,?,?)", [createId(), projectId, oldPath, file.content, "before rename", now]);
    await db.runAsync("UPDATE project_files SET path=?,updated_at=? WHERE project_id=? AND path=?", [newPath, now, projectId, oldPath]);
    await db.runAsync("UPDATE projects SET updated_at=? WHERE id=?", [now, projectId]);
  });
}

export async function deleteProjectFile(projectId: string, inputPath: string) {
  const path = normalizeProjectPath(inputPath);
  const db = await database();
  const now = timestamp();
  await db.withTransactionAsync(async () => {
    const file = await db.getFirstAsync<{content:string}>("SELECT content FROM project_files WHERE project_id=? AND path=?", [projectId, path]);
    if (!file) return;
    await db.runAsync("INSERT INTO file_versions(id,project_id,path,content,reason,created_at) VALUES(?,?,?,?,?,?)", [createId(), projectId, path, file.content, "before delete", now]);
    await db.runAsync("DELETE FROM project_files WHERE project_id=? AND path=?", [projectId, path]);
    await db.runAsync("UPDATE projects SET updated_at=? WHERE id=?", [now, projectId]);
  });
}

export async function listFileVersions(projectId: string, inputPath: string) {
  const path = normalizeProjectPath(inputPath);
  return (await database()).getAllAsync<any>(
    "SELECT * FROM file_versions WHERE project_id=? AND path=? ORDER BY created_at DESC",
    [projectId, path],
  );
}

export async function restoreFileVersion(projectId: string, versionId: string) {
  const db = await database();
  const version = await db.getFirstAsync<any>("SELECT * FROM file_versions WHERE id=? AND project_id=?", [versionId, projectId]);
  if (!version) throw new Error("That file version is no longer available.");
  await saveProjectFile(projectId, version.path, version.content, "restore version");
}

export async function deleteProject(id: string) {
  const db = await database();
  await db.withTransactionAsync(async () => {
    await db.runAsync("DELETE FROM file_versions WHERE project_id=?", [id]);
    await db.runAsync("DELETE FROM project_files WHERE project_id=?", [id]);
    await db.runAsync("DELETE FROM task_runs WHERE project_id=?", [id]);
    await db.runAsync("DELETE FROM usage_records WHERE project_id=?", [id]);
    await db.runAsync("DELETE FROM projects WHERE id=?", [id]);
  });
}

export async function setProjectSummary(id: string, summary: string) {
  await (await database()).runAsync("UPDATE projects SET summary=?,updated_at=? WHERE id=?", [summary.slice(0, 4000), timestamp(), id]);
}

export async function recordUsage(input: {
  conversationId?: string; projectId?: string; provider: string; model: string;
  inputTokens?: number; outputTokens?: number; totalTokens?: number;
}) {
  const db = await database();
  await db.runAsync(
    "INSERT INTO usage_records(id,conversation_id,project_id,provider,model,input_tokens,output_tokens,total_tokens,created_at) VALUES(?,?,?,?,?,?,?,?,?)",
    [createId(), input.conversationId ?? null, input.projectId ?? null, input.provider, input.model, input.inputTokens ?? null, input.outputTokens ?? null, input.totalTokens ?? null, timestamp()],
  );
}

export async function getUsageSummary(conversationId?: string) {
  const db = await database();
  if (conversationId) {
    return db.getFirstAsync<any>(
      "SELECT SUM(input_tokens) AS input_tokens,SUM(output_tokens) AS output_tokens,SUM(total_tokens) AS total_tokens,COUNT(*) AS requests FROM usage_records WHERE conversation_id=?",
      [conversationId],
    );
  }
  return db.getFirstAsync<any>(
    "SELECT SUM(input_tokens) AS input_tokens,SUM(output_tokens) AS output_tokens,SUM(total_tokens) AS total_tokens,COUNT(*) AS requests FROM usage_records",
  );
}

export async function getPreference(key: string) {
  const row = await (await database()).getFirstAsync<{value:string}>("SELECT value FROM preferences WHERE key=?", [key]);
  return row?.value;
}

export async function setPreference(key: string, value: string) {
  await (await database()).runAsync(
    "INSERT INTO preferences(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
    [key, value],
  );
}
