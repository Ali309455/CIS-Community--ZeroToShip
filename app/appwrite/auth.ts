"use client";

// auth.ts
//
// Client-side only. Wraps Appwrite's Account API (email/password auth)
// and keeps it in sync with the `users` table row that holds profile
// fields (department, university, etc.) that Account itself doesn't
// store.
//
// Pattern used: the `users` table row is created with rowId === the
// Appwrite Auth account's $id, so a profile can always be fetched with
// dbservice.getUserProfile(account.$id) — no separate "userId" column
// needed on the users table itself.

import { Account, Client, ID, OAuthProvider } from "appwrite";
import type { Models } from "appwrite";
import config from "../config/config";
import dbservice from "./dbservice";
import type { NewUser } from "../types";

export class AuthService {
  client = new Client();
  account: Account;

  constructor() {
    this.client.setEndpoint(config.appwriteUrl).setProject(config.appwriteProjectId);
    this.account = new Account(this.client);
  }

  
  //  * Creates the Appwrite Auth account AND the matching `users` profile row, then logs the user in immediately.
  async createAccount({
    email,
    password,
    name,
    department,
    university,
  }: {
    email: string;
    password: string;
    name: string;
    department: string;
    university: string;
  }): Promise<Models.User<Models.Preferences> | false> {
    try {
      const account = await this.account.create(ID.unique(), email, password, name);

      // Immediately create the profile row, keyed by the same id.
      const profile: NewUser = { name, email, department, university };
      await dbservice.createUserProfile(account.$id, profile);

      // Log them in right away so the session exists.
      await this.login({ email, password });

      return account;
    } catch (error) {
      console.log("Create Account Error: ", error);
      return false;
    }
  }

  async login({
    email,
    password,
  }: {
    email: string;
    password: string;
  }): Promise<Models.Session | false> {
    try {
      return await this.account.createEmailPasswordSession(email, password);
    } catch (error) {
      console.log("Login Error: ", error);
      return false;
    }
  }

  async getCurrentUser(): Promise<Models.User<Models.Preferences> | false> {
    try {
      return await this.account.get();
    } catch (error) {
      console.log("Get Current User Error: ", error);
      return false;
    }
  }

  async createJWT(): Promise<string | false> {
    try {
      const { jwt } = await this.account.createJWT();
      return jwt;
    } catch (error) {
      console.log("Create JWT Error: ", error);
      return false;
    }
  }

  async logout(): Promise<boolean> {
    try {
      await this.account.deleteSession("current");
      return true;
    } catch (error) {
      console.log("Logout Error: ", error);
      return false;
    }
  }

  async logoutAllSessions(): Promise<boolean> {
    try {
      await this.account.deleteSessions();
      return true;
    } catch (error) {
      console.log("Logout All Sessions Error: ", error);
      return false;
    }
  }

  async updateName(name: string): Promise<Models.User<Models.Preferences> | false> {
    try {
      return await this.account.updateName(name);
    } catch (error) {
      console.log("Update Name Error: ", error);
      return false;
    }
  }

  async updateEmail(email: string, password: string): Promise<Models.User<Models.Preferences> | false> {
    try {
      return await this.account.updateEmail(email, password);
    } catch (error) {
      console.log("Update Email Error: ", error);
      return false;
    }
  }

  async updatePassword(newPassword: string, oldPassword: string): Promise<Models.User<Models.Preferences> | false> {
    try {
      return await this.account.updatePassword(newPassword, oldPassword);
    } catch (error) {
      console.log("Update Password Error: ", error);
      return false;
    }
  }

  async sendPasswordRecovery(email: string, redirectUrl: string): Promise<Models.Token | false> {
    try {
      return await this.account.createRecovery(email, redirectUrl);
    } catch (error) {
      console.log("Send Password Recovery Error: ", error);
      return false;
    }
  }

  async confirmPasswordRecovery(
    userId: string,
    secret: string,
    newPassword: string,
  ): Promise<Models.Token | false> {
    try {
      return await this.account.updateRecovery(userId, secret, newPassword);
    } catch (error) {
      console.log("Confirm Password Recovery Error: ", error);
      return false;
    }
  }

  async sendVerificationEmail(redirectUrl: string): Promise<Models.Token | false> {
    try {
      return await this.account.createVerification(redirectUrl);
    } catch (error) {
      console.log("Send Verification Email Error: ", error);
      return false;
    }
  }

  async confirmVerification(userId: string, secret: string): Promise<Models.Token | false> {
    try {
      return await this.account.updateVerification(userId, secret);
    } catch (error) {
      console.log("Confirm Verification Error: ", error);
      return false;
    }
  }

  // =====================================================================
  // OAuth (GitHub)
  // =====================================================================

  /**
   * Initiates GitHub OAuth2 login. This redirects the browser away from
   * your app to GitHub, then back to the redirectUrl with an active
   * session. Because this is a full-page redirect, it does not return a
   * value — the callback route handles session detection + profile init.
   */
  loginWithGitHub(redirectUrl: string = window.location.origin + "/api/auth/callback"): void {
    this.account.createOAuth2Session(
      OAuthProvider.Github,
      redirectUrl,
      window.location.origin + "/sign-in",
    );
  }

  /**
   * Initiates Google OAuth2 login.
   */
  loginWithGoogle(redirectUrl: string = window.location.origin + "/api/auth/callback"): void {
    this.account.createOAuth2Session(
      OAuthProvider.Google,
      redirectUrl,
      window.location.origin + "/sign-in",
    );
  }
}

const authService = new AuthService();
export default authService;