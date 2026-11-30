import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { type BuildLog, FILES, findProblems } from "./schema.ts";

/**
 * Reads this project's `.buildlog/` folder and returns it only if every file
 * matches the format. Anything wrong throws, naming the file and the field,
 * so bad data fails the build instead of reaching a page.
 */
export function loadBuildLog(): BuildLog {
  const read = <S extends z.ZodType>(file: string, schema: S): z.infer<S> => {
    let json: unknown;
    try {
      // Spelling out the folder here keeps the bundler from packaging the
      // whole project just in case this reads from somewhere else.
      json = JSON.parse(readFileSync(join(process.cwd(), ".buildlog", file), "utf8"));
    } catch (error) {
      throw new Error(`.buildlog/${file} could not be read: ${(error as Error).message}`);
    }
    const result = schema.safeParse(json);
    if (!result.success) throw new Error(`.buildlog/${file} is not valid:\n${z.prettifyError(result.error)}`);
    return result.data;
  };

  const log: BuildLog = {
    project: read(FILES.project.file, FILES.project.schema),
    process: read(FILES.process.file, FILES.process.schema),
    architecture: read(FILES.architecture.file, FILES.architecture.schema),
    tours: read(FILES.tours.file, FILES.tours.schema).tours,
    migrations: read(FILES.migrations.file, FILES.migrations.schema).migrations,
  };

  const problems = findProblems(log);
  if (problems.length) throw new Error(`.buildlog has ${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  return log;
}
