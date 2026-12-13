"use client";

// auth.ts
//
// Client-side only. Wraps Appwrite's Account API (sign-in, sessions, recovery).

import { Account, Client, ID, OAuthProvider } from "appwrite";
import type { Models } from "appwrite";
import config from "../config/config";

export class AuthService {
  client = new Client();
  account: Account;
  /** Appwrite's reason for the last failed sign-up or sign-in. */
  lastError = "";

  constructor() {
    this.client.setEndpoint(config.appwriteUrl).setProject(config.appwriteProjectId);
    this.account = new Account(this.client);
  }

  
  /** Creates the account and signs in. The profile row is created by the API. */
  async createAccount({
    email,
    password,
    name,
  }: {
    email: string;
    password: string;
    name: string;
  }): Promise<boolean> {
    try {
      await this.account.create(ID.unique(), email, password, name);
      return Boolean(await this.login({ email, password }));
    } catch (error) {
      console.log("Create Account Error: ", error);
      this.lastError = (error as Error).message;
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
    this.lastError = "";
    // Appwrite refuses a new session while an old one is still active.
    await this.account.deleteSession("current").catch(() => {});
    try {
      return await this.account.createEmailPasswordSession(email, password);
    } catch (error) {
      console.log("Login Error: ", error);
      this.lastError = (error as Error).message;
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
  // OAuth (Google, GitHub)
  // =====================================================================

  // Token flow: Appwrite redirects back with ?userId&secret and the app creates
  // the session itself. The cookie-only flow (createOAuth2Session) breaks when
  // the browser blocks third-party cookies, e.g. localhost + cloud.appwrite.io.
  private loginWithProvider(provider: OAuthProvider): void {
    const callback = window.location.origin + "/auth/callback";
    this.account.createOAuth2Token({ provider, success: callback, failure: callback });
  }

  loginWithGitHub(): void {
    this.loginWithProvider(OAuthProvider.Github);
  }

  loginWithGoogle(): void {
    this.loginWithProvider(OAuthProvider.Google);
  }

  /** Turns the one-time token from the OAuth redirect into a session. */
  async completeOAuth(userId: string, secret: string): Promise<boolean> {
    await this.account.deleteSession("current").catch(() => {});
    try {
      await this.account.createSession({ userId, secret });
      return true;
    } catch (error) {
      console.log("OAuth Session Error: ", error);
      this.lastError = (error as Error).message;
      return false;
    }
  }
}

const authService = new AuthService();
export default authService;