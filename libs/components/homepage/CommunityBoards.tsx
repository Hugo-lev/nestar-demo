import React, { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_BOARD_ARTICLES } from '../../../apollo/user/query';
import { BoardArticleCategory } from '../../enums/board-article.enum';
import Link from 'next/link';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Stack, Typography } from '@mui/material';
import CommunityCard from './CommunityCard';
import { BoardArticle } from '../../types/board-article/board-article';

const CommunityBoards = () => {
	const device = useDeviceDetect();
	const searchCommunity = {
		page: 1,
		limit: 4,
		sort: 'articleViews',
		direction: 'DESC',
	};
	const [newsArticles, setNewsArticles] = useState<BoardArticle[]>([]);
	const [freeArticles, setFreeArticles] = useState<BoardArticle[]>([]);
	const { data: newsData } = useQuery(GET_BOARD_ARTICLES, {
		variables: { input: { ...searchCommunity, search: { articleCategory: BoardArticleCategory.NEWS } } },
		fetchPolicy: 'network-only',
	});
	const { data: freeData } = useQuery(GET_BOARD_ARTICLES, {
		variables: { input: { ...searchCommunity, search: { articleCategory: BoardArticleCategory.FREE } } },
		fetchPolicy: 'network-only',
	});
	useEffect(() => {
		setNewsArticles(newsData?.getBoardArticles?.list ?? []);
	}, [newsData]);
	useEffect(() => {
		setFreeArticles(freeData?.getBoardArticles?.list ?? []);
	}, [freeData]);

	/** APOLLO REQUESTS **/

	return (
			<Stack className={'community-board'}>
				<Stack className={'container'}>
					<Stack>
						<Typography variant={'h1'}>COMMUNITY BOARD HIGHLIGHTS</Typography>
					</Stack>
					<Stack className="community-main">
						<Stack className={'community-left'}>
							<Stack className={'content-top'}>
								<Link href={'/community?articleCategory=NEWS'}>
									<span>News</span>
								</Link>
								<img src="/img/icons/arrowBig.svg" alt="" />
							</Stack>
							<Stack className={'card-wrap'}>
								{newsArticles.map((article, index) => {
									return <CommunityCard vertical={true} article={article} index={index} key={article?._id} />;
								})}
							</Stack>
						</Stack>
						<Stack className={'community-right'}>
							<Stack className={'content-top'}>
								<Link href={'/community?articleCategory=FREE'}>
									<span>Free</span>
								</Link>
								<img src="/img/icons/arrowBig.svg" alt="" />
							</Stack>
							<Stack className={'card-wrap vertical'}>
								{freeArticles.map((article, index) => {
									return <CommunityCard vertical={false} article={article} index={index} key={article?._id} />;
								})}
							</Stack>
						</Stack>
					</Stack>
				</Stack>
			</Stack>
	);
};

export default CommunityBoards;
