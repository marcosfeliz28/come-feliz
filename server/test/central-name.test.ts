import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { CENTRAL_DATA_FOLDER, CENTRAL_NAME } from "../../coach-app/src/brand";

/* L3-33: the coaches see «Central Come Feliz»; the data folder and the keys do not move. */

const COACH_APP = fileURLToPath(new URL("../../coach-app/", import.meta.url));
const read = (p: string) => readFileSync(join(COACH_APP, p), "utf8");

describe("L3-33: «Central Come Feliz»", () => {
  it("the window title, the page title and the headings use the new name", () => {
    expect(CENTRAL_NAME).toBe("Central Come Feliz");
    expect(read("src/renderer/index.html")).toContain("<title>Central Come Feliz</title>");
    const main = read("src/main.ts");
    expect(main).toContain("title: CENTRAL_NAME,");
    expect(main).not.toMatch(/title: 'Central de Marcos'/);
    expect(read("src/renderer/app.ts")).not.toMatch(/textContent: 'Central de Marcos'/);
  });

  it("the package identity, which Electron turns into the data folder, is unchanged", () => {
    const pkg = JSON.parse(read("package.json")) as { name: string; productName: string };
    expect(pkg.productName).toBe(CENTRAL_DATA_FOLDER);
    expect(pkg.name).toBe("central-de-marcos");
    // Nobody moves the data folder by hand either.
    expect(read("src/main.ts")).not.toMatch(/setPath\(\s*'userData'|app\.setName\(/);
    // The key backup keeps its file name, so existing copies match the instructions.
    expect(read("src/main.ts")).toContain("defaultPath: 'central-de-marcos-llave.json'");
  });
});
