import { useEffect } from 'react';
import { useRouter } from 'next/router';

const PropertyDetailRedirect = () => {
	const router = useRouter();
	const productId = router.query.productId;

	useEffect(() => {
		if (!router.isReady || typeof productId !== 'string') return;
		void router.replace({ pathname: '/property/detail', query: { id: productId } });
	}, [productId, router]);

	return <main aria-live="polite">Loading property…</main>;
};

export default PropertyDetailRedirect;
