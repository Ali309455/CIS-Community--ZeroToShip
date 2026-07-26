"use client";

// dbservice.ts
//
// Client-side only. One TablesDB-backed method per operation your
// architecture actually needs, grouped by entity (users, userLinks,
// skills, userSkills, projects, projectMembers, projectSkillNeeds,
// applications).
//
// Same defensive style as your sample file (try/catch + console.log),
// but typed against the interfaces in types.ts and against the table
// IDs in config.ts instead of a single hardcoded table.

import { Client, TablesDB, Storage, Query, ID } from "appwrite";
import config from "../config/config";
import type {
  UserRow,
  NewUser,
  UserLinkRow,
  NewUserLink,
  SkillRow,
  NewSkill,
  UserSkillRow,
  NewUserSkill,
  ProjectRow,
  NewProject,
  ProjectStatus,
  ProjectMemberRow,
  NewProjectMember,
  ProjectSkillNeedRow,
  NewProjectSkillNeed,
  ApplicationRow,
  NewApplication,
  ApplicationStatus,
} from "../types";

export class DbService {
  client = new Client();
  tables: TablesDB;
  storage: Storage;

  constructor() {
    this.client.setEndpoint(config.appwriteUrl).setProject(config.appwriteProjectId);
    this.tables = new TablesDB(this.client);
    this.storage = new Storage(this.client);
  }

  // =====================================================================
  // users
  // =====================================================================

  /** rowId is deliberately the Appwrite Auth account id — see auth.ts */
  async createUserProfile(userId: string, data: NewUser) {
    try {
      return await this.tables.createRow<UserRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.users,
        rowId: userId,
        data,
      });
    } catch (error) {
      console.log("Create User Profile Error: ", error);
    }
  }

  async getUserProfile(userId: string) {
    try {
      return await this.tables.getRow<UserRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.users,
        rowId: userId,
      });
    } catch (error) {
      console.log("Get User Profile Error: ", error);
    }
  }

  async updateUserProfile(userId: string, data: Partial<NewUser>) {
    try {
      return await this.tables.updateRow<UserRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.users,
        rowId: userId,
        data,
      });
    } catch (error) {
      console.log("Update User Profile Error: ", error);
    }
  }

  async listUsersByUniversity(university: string) {
    try {
      return await this.tables.listRows<UserRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.users,
        queries: [Query.equal("university", university)],
      });
    } catch (error) {
      console.log("List Users By University Error: ", error);
    }
  }

  // =====================================================================
  // userLinks
  // =====================================================================

  async addUserLink(data: NewUserLink) {
    try {
      return await this.tables.createRow<UserLinkRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.userLinks,
        rowId: ID.unique(),
        data,
      });
    } catch (error) {
      console.log("Add User Link Error: ", error);
    }
  }

  async listUserLinks(userId: string) {
    try {
      return await this.tables.listRows<UserLinkRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.userLinks,
        queries: [Query.equal("userId", userId)],
      });
    } catch (error) {
      console.log("List User Links Error: ", error);
    }
  }

  async deleteUserLink(linkId: string) {
    try {
      await this.tables.deleteRow({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.userLinks,
        rowId: linkId,
      });
      return true;
    } catch (error) {
      console.log("Delete User Link Error: ", error);
      return false;
    }
  }

  // =====================================================================
  // skills  (mostly-static reference data)
  // =====================================================================

  async createSkill(data: NewSkill) {
    try {
      return await this.tables.createRow<SkillRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.skills,
        rowId: ID.unique(),
        data,
      });
    } catch (error) {
      console.log("Create Skill Error: ", error);
    }
  }

  async listSkills() {
    try {
      return await this.tables.listRows<SkillRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.skills,
        queries: [Query.limit(100)],
      });
    } catch (error) {
      console.log("List Skills Error: ", error);
    }
  }

  async listSkillsByCategory(category: string) {
    try {
      return await this.tables.listRows<SkillRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.skills,
        queries: [Query.equal("category", category)],
      });
    } catch (error) {
      console.log("List Skills By Category Error: ", error);
    }
  }

  // =====================================================================
  // userSkills  (junction: users <-> skills)
  // =====================================================================

  async addUserSkill(data: NewUserSkill) {
    try {
      return await this.tables.createRow<UserSkillRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.userSkills,
        rowId: ID.unique(),
        data,
      });
    } catch (error) {
      console.log("Add User Skill Error: ", error);
    }
  }

  async listUserSkills(userId: string) {
    try {
      return await this.tables.listRows<UserSkillRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.userSkills,
        queries: [Query.equal("userId", userId)],
      });
    } catch (error) {
      console.log("List User Skills Error: ", error);
    }
  }

  async removeUserSkill(userSkillId: string) {
    try {
      await this.tables.deleteRow({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.userSkills,
        rowId: userSkillId,
      });
      return true;
    } catch (error) {
      console.log("Remove User Skill Error: ", error);
      return false;
    }
  }

  // =====================================================================
  // projects
  // =====================================================================

  async createProject(data: NewProject) {
    try {
      return await this.tables.createRow<ProjectRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.projects,
        rowId: ID.unique(),
        data,
      });
    } catch (error) {
      console.log("Create Project Error: ", error);
    }
  }

  async getProject(projectId: string) {
    try {
      return await this.tables.getRow<ProjectRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.projects,
        rowId: projectId,
      });
    } catch (error) {
      console.log("Get Project Error: ", error);
    }
  }

  async updateProject(projectId: string, data: Partial<NewProject>) {
    try {
      return await this.tables.updateRow<ProjectRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.projects,
        rowId: projectId,
        data,
      });
    } catch (error) {
      console.log("Update Project Error: ", error);
    }
  }

  async deleteProject(projectId: string) {
    try {
      await this.tables.deleteRow({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.projects,
        rowId: projectId,
      });
      return true;
    } catch (error) {
      console.log("Delete Project Error: ", error);
      return false;
    }
  }

  /** Directory feed — e.g. only "recruiting" projects. Omit status for all. */
  async listProjects(status?: ProjectStatus) {
    try {
      return await this.tables.listRows<ProjectRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.projects,
        queries: status ? [Query.equal("status", status)] : [],
      });
    } catch (error) {
      console.log("List Projects Error: ", error);
    }
  }

  async listProjectsByOwner(ownerId: string) {
    try {
      return await this.tables.listRows<ProjectRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.projects,
        queries: [Query.equal("ownerId", ownerId)],
      });
    } catch (error) {
      console.log("List Projects By Owner Error: ", error);
    }
  }

  // =====================================================================
  // projectMembers  (confirmed team membership)
  // =====================================================================

  async addProjectMember(data: NewProjectMember) {
    try {
      return await this.tables.createRow<ProjectMemberRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.projectMembers,
        rowId: ID.unique(),
        data,
      });
    } catch (error) {
      console.log("Add Project Member Error: ", error);
    }
  }

  async listProjectMembers(projectId: string) {
    try {
      return await this.tables.listRows<ProjectMemberRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.projectMembers,
        queries: [Query.equal("projectId", projectId)],
      });
    } catch (error) {
      console.log("List Project Members Error: ", error);
    }
  }

  /** All projects a given user is (confirmed) on, across owners. */
  async listMembershipsByUser(userId: string) {
    try {
      return await this.tables.listRows<ProjectMemberRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.projectMembers,
        queries: [Query.equal("userId", userId)],
      });
    } catch (error) {
      console.log("List Memberships By User Error: ", error);
    }
  }

  async removeProjectMember(memberId: string) {
    try {
      await this.tables.deleteRow({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.projectMembers,
        rowId: memberId,
      });
      return true;
    } catch (error) {
      console.log("Remove Project Member Error: ", error);
      return false;
    }
  }

  // =====================================================================
  // projectSkillNeeds  (open "vacancy" postings)
  // =====================================================================

  async addSkillNeed(data: NewProjectSkillNeed) {
    try {
      return await this.tables.createRow<ProjectSkillNeedRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.projectSkillNeeds,
        rowId: ID.unique(),
        data,
      });
    } catch (error) {
      console.log("Add Skill Need Error: ", error);
    }
  }

  async listSkillNeeds(projectId: string) {
    try {
      return await this.tables.listRows<ProjectSkillNeedRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.projectSkillNeeds,
        queries: [Query.equal("projectId", projectId)],
      });
    } catch (error) {
      console.log("List Skill Needs Error: ", error);
    }
  }

  /** Discovery: "which projects need a React dev right now?" */
  async listSkillNeedsBySkill(skillId: string) {
    try {
      return await this.tables.listRows<ProjectSkillNeedRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.projectSkillNeeds,
        queries: [Query.equal("skillId", skillId), Query.greaterThan("spotsOpen", 0)],
      });
    } catch (error) {
      console.log("List Skill Needs By Skill Error: ", error);
    }
  }

  async updateSkillNeedSpots(needId: string, spotsOpen: number) {
    try {
      return await this.tables.updateRow<ProjectSkillNeedRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.projectSkillNeeds,
        rowId: needId,
        data: { spotsOpen },
      });
    } catch (error) {
      console.log("Update Skill Need Spots Error: ", error);
    }
  }

  async deleteSkillNeed(needId: string) {
    try {
      await this.tables.deleteRow({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.projectSkillNeeds,
        rowId: needId,
      });
      return true;
    } catch (error) {
      console.log("Delete Skill Need Error: ", error);
      return false;
    }
  }

  // =====================================================================
  // applications  (pending -> accepted/rejected)
  // =====================================================================

  async applyToProject(data: NewApplication) {
    try {
      return await this.tables.createRow<ApplicationRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.applications,
        rowId: ID.unique(),
        data: { ...data, status: "pending" },
      });
    } catch (error) {
      console.log("Apply To Project Error: ", error);
    }
  }

  /** A student's own application history. */
  async listApplicationsByApplicant(applicantId: string) {
    try {
      return await this.tables.listRows<ApplicationRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.applications,
        queries: [Query.equal("applicantId", applicantId)],
      });
    } catch (error) {
      console.log("List Applications By Applicant Error: ", error);
    }
  }

  /** A project owner reviewing incoming applicants. */
  async listApplicationsByProject(projectId: string) {
    try {
      return await this.tables.listRows<ApplicationRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.applications,
        queries: [Query.equal("projectId", projectId)],
      });
    } catch (error) {
      console.log("List Applications By Project Error: ", error);
    }
  }

  async updateApplicationStatus(applicationId: string, status: ApplicationStatus) {
    try {
      return await this.tables.updateRow<ApplicationRow>({
        databaseId: config.appwriteDatabaseId,
        tableId: config.tables.applications,
        rowId: applicationId,
        data: { status },
      });
    } catch (error) {
      console.log("Update Application Status Error: ", error);
    }
  }

  /**
   * Accepts an application: marks it accepted, then adds the applicant as
   * a confirmed project member. Appwrite has no cross-table transactions
   * triggered by a field change, so this is done as two explicit calls —
   * exactly the manual "application-level handoff" the architecture doc
   * calls out (Section 4.4). Wrap in a Cloud Function later if you want
   * this atomic.
   */
  async acceptApplication(application: ApplicationRow, role: string) {
    try {
      const updated = await this.updateApplicationStatus(application.$id, "accepted");
      if (!updated) return false;

      const member = await this.addProjectMember({
        projectId: application.projectId,
        userId: application.applicantId,
        role,
      });
      if (!member) return false;

      return { application: updated, member };
    } catch (error) {
      console.log("Accept Application Error: ", error);
      return false;
    }
  }

  async rejectApplication(applicationId: string) {
    return this.updateApplicationStatus(applicationId, "rejected");
  }

  // =====================================================================
  // storage (unchanged from your sample — kept for portfolio/project images)
  // =====================================================================

  async uploadFile(file: File) {
    try {
      return await this.storage.createFile(config.appwriteStorageId, ID.unique(), file);
    } catch (error) {
      console.log("Upload File Error: ", error);
    }
  }

  async deleteFile(fileId: string) {
    try {
      await this.storage.deleteFile(config.appwriteStorageId, fileId);
      return true;
    } catch (error) {
      console.log("Delete File Error: ", error);
      return false;
    }
  }

  getFilePreview(fileId: string) {
    try {
      return this.storage.getFileView(config.appwriteStorageId, fileId);
    } catch (error) {
      console.log("Get File Preview Error: ", error);
    }
  }
}

const dbservice = new DbService();
export default dbservice;