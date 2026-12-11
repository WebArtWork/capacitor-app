export interface MsauthSettings {
	/** Application (client) ID of the app registration in Microsoft Entra ID. */
	clientId: string;
	/** Tenant ID or domain; `common` signs in any Microsoft account. */
	tenant: string;
	/** Space-separated scopes. */
	scopes: string;
}

export interface SignedInAccount {
	username: string;
	tenantId: string;
	scopes: string[];
	expiresOn?: number;
}
