-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Checklist" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'GUARDA_VIDAS',
    "userId" TEXT NOT NULL,
    "areaId" TEXT,
    "postId" TEXT,
    "shift" TEXT NOT NULL,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startTime" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endTime" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'EM_ANDAMENTO',
    "generalNotes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Checklist_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Checklist_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Checklist_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Checklist" ("areaId", "code", "createdAt", "date", "endTime", "id", "postId", "shift", "startTime", "status", "updatedAt", "userId") SELECT "areaId", "code", "createdAt", "date", "endTime", "id", "postId", "shift", "startTime", "status", "updatedAt", "userId" FROM "Checklist";
DROP TABLE "Checklist";
ALTER TABLE "new_Checklist" RENAME TO "Checklist";
CREATE UNIQUE INDEX "Checklist_code_key" ON "Checklist"("code");
CREATE TABLE "new_ChecklistCategory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'GUARDA_VIDAS',
    "order" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_ChecklistCategory" ("active", "createdAt", "id", "name", "order", "updatedAt") SELECT "active", "createdAt", "id", "name", "order", "updatedAt" FROM "ChecklistCategory";
DROP TABLE "ChecklistCategory";
ALTER TABLE "new_ChecklistCategory" RENAME TO "ChecklistCategory";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
