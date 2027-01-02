import decodeJWT from 'jwt-decode';
import { initializeApollo } from '../../apollo/client';
import { userVar } from '../../apollo/store';
import { CustomJwtPayload } from '../types/customJwtPayload';
import { LOGIN, SIGN_UP } from '../../apollo/user/mutation';

export function getJwtToken(): any {
	if (typeof window !== 'undefined') {
		return localStorage.getItem('accessToken') ?? '';
	}
}

export function setJwtToken(token: string) {
	localStorage.setItem('accessToken', token);
}

export const logIn = async (nick: string, password: string): Promise<void> => {
	try {
		const { jwtToken } = await requestJwtToken({ nick, password });

		if (!jwtToken) throw new Error('The server did not return an access token.');
		updateStorage({ jwtToken });
		updateUserInfo(jwtToken);
	} catch (err) {
		logOut();
		throw err instanceof Error ? err : new Error('Unable to log in. Please try again.');
	}
};

const requestJwtToken = async ({
	nick,
	password,
}: {
	nick: string;
	password: string;
}): Promise<{ jwtToken: string }> => {
	const apolloClient = await initializeApollo();
	if (!process.env.REACT_APP_API_GRAPHQL_URL) {
		throw new Error('The GraphQL API URL is missing. Set REACT_APP_API_GRAPHQL_URL in .env.local.');
	}

	try {
		const result = await apolloClient.mutate({
			mutation: LOGIN,
			variables: { input: { memberNick: nick, memberPassword: password } },
			fetchPolicy: 'network-only',
		});

		const { accessToken } = result?.data?.login ?? {};

		return { jwtToken: accessToken };
	} catch (err: any) {
		const message = err?.graphQLErrors?.[0]?.message ?? err?.networkError?.message ?? err?.message;
		switch (message) {
			case 'Definer: login and password do not match':
				throw new Error('Please check your password again.');
			case 'Definer: user has been blocked!':
				throw new Error('User has been blocked.');
		}
		throw new Error(message || 'Unable to log in. Please check your connection and try again.');
	}
};

export const signUp = async (nick: string, password: string, phone: string, type: string): Promise<void> => {
	try {
		const { jwtToken } = await requestSignUpJwtToken({ nick, password, phone, type });

		if (!jwtToken) throw new Error('The server did not return an access token.');
		updateStorage({ jwtToken });
		updateUserInfo(jwtToken);
	} catch (err) {
		logOut();
		throw err instanceof Error ? err : new Error('Unable to create your account. Please try again.');
	}
};

const requestSignUpJwtToken = async ({
	nick,
	password,
	phone,
	type,
}: {
	nick: string;
	password: string;
	phone: string;
	type: string;
}): Promise<{ jwtToken: string }> => {
	const apolloClient = await initializeApollo();
	if (!process.env.REACT_APP_API_GRAPHQL_URL) {
		throw new Error('The GraphQL API URL is missing. Set REACT_APP_API_GRAPHQL_URL in .env.local.');
	}

	try {
		const result = await apolloClient.mutate({
			mutation: SIGN_UP,
			variables: {
				input: { memberNick: nick, memberPassword: password, memberPhone: phone, memberType: type },
			},
			fetchPolicy: 'network-only',
		});

		const { accessToken } = result?.data?.signup ?? {};

		return { jwtToken: accessToken };
	} catch (err: any) {
		const message = err?.graphQLErrors?.[0]?.message ?? err?.networkError?.message ?? err?.message;
		switch (message) {
			case 'Definer: login and password do not match':
				throw new Error('Please check your password again.');
			case 'Definer: user has been blocked!':
				throw new Error('User has been blocked.');
		}
		throw new Error(message || 'Unable to create your account. Please check your connection and try again.');
	}
};

export const updateStorage = ({ jwtToken }: { jwtToken: any }) => {
	setJwtToken(jwtToken);
	window.localStorage.setItem('login', Date.now().toString());
};

export const updateUserInfo = (jwtToken: any) => {
	if (!jwtToken) return false;

	const claims = decodeJWT<CustomJwtPayload>(jwtToken);
	userVar({
		_id: claims._id ?? '',
		memberType: claims.memberType ?? '',
		memberStatus: claims.memberStatus ?? '',
		memberAuthType: claims.memberAuthType,
		memberPhone: claims.memberPhone ?? '',
		memberNick: claims.memberNick ?? '',
		memberFullName: claims.memberFullName ?? '',
		memberImage:
			claims.memberImage === null || claims.memberImage === undefined
				? '/img/profile/defaultUser.svg'
				: `${claims.memberImage}`,
		memberAddress: claims.memberAddress ?? '',
		memberDesc: claims.memberDesc ?? '',
		memberProperties: claims.memberProperties,
		memberRank: claims.memberRank,
		memberArticles: claims.memberArticles,
		memberPoints: claims.memberPoints,
		memberLikes: claims.memberLikes,
		memberViews: claims.memberViews,
		memberWarnings: claims.memberWarnings,
		memberBlocks: claims.memberBlocks,
	});
};

export const logOut = () => {
	deleteStorage();
	deleteUserInfo();
};

const deleteStorage = () => {
	if (typeof window === 'undefined') return;
	localStorage.removeItem('accessToken');
	window.localStorage.setItem('logout', Date.now().toString());
};

const deleteUserInfo = () => {
	userVar({
		_id: '',
		memberType: '',
		memberStatus: '',
		memberAuthType: '',
		memberPhone: '',
		memberNick: '',
		memberFullName: '',
		memberImage: '',
		memberAddress: '',
		memberDesc: '',
		memberProperties: 0,
		memberRank: 0,
		memberArticles: 0,
		memberPoints: 0,
		memberLikes: 0,
		memberViews: 0,
		memberWarnings: 0,
		memberBlocks: 0,
	});
};
