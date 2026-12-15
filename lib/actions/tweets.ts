"use server";
import { redirect } from "next/navigation";
import { getSession } from "../auth/auth-actions";
import { prisma } from "../prisma";
import { createNotification } from "./notifications";
import { updateTag, cacheLife, cacheTag, revalidatePath } from "next/cache";

export async function createTweet(content: string, imageUrl?: string) {
  const session = await getSession();

  if (!session?.user) {
    redirect("/sign-in");
  }

  try {
    const tweet = await prisma.tweet.create({
      data: {
        content,
        imageUrl,
        authorId: session.user.id,
      },
    });

    // Revalidate cached data
    //updateTag("tweets");
    updateTag("tweets");
    updateTag("paginated-tweets");
    updateTag("user-tweets");
    updateTag("user-profile");
    revalidatePath("/");

    return { success: true, tweet };
  } catch (err) {
    console.error("Error creating tweet:", err);
    return { success: false, error: "Failed to tweet" };
  }
}

export async function createReplyTweet(
  tweetId: string,
  content: string,
  imageUrl?: string,
) {
  const session = await getSession();

  if (!session?.user) {
    redirect("/sign-in");
  }

  try {
    const tweet = await prisma.tweet.create({
      data: {
        content,
        imageUrl,
        authorId: session.user.id,
        parentId: tweetId,
      },
    });

    // Create the notification
    const originalTweet = await prisma.tweet.findUnique({
      where: {
        id: tweetId,
      },
      select: {
        authorId: true,
      },
    });

    if (originalTweet) {
      await createNotification(
        "REPLY",
        originalTweet.authorId,
        session.user.id,
        tweetId,
      );
    }

    // Revalidate cached data
    updateTag("tweets");
    updateTag("paginated-tweets");
    updateTag("user-tweets");
    updateTag(`tweet-${tweetId}`);
    updateTag(`tweet-replies-${tweetId}`);
    updateTag("user-profile");
    updateTag("user-replies");
    revalidatePath("/");

    return { success: true, tweet };
  } catch (err) {
    console.error("Error creating tweet:", err);
    return { success: false, error: "Failed to tweet" };
  }
}

async function getCachedTweetById(tweetId: string) {
  "use cache";
  cacheTag("tweet-detail");
  cacheTag(`tweet-${tweetId}`);
  cacheLife({ revalidate: 300 });

  try {
    const tweet = await prisma.tweet.findUnique({
      where: {
        id: tweetId,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
        likes: true,
        retweets: true,
      },
    });

    if (!tweet) {
      return { success: false, error: "Tweet was not found" };
    }

    return { success: true, tweet };
  } catch (err) {
    console.error("Error getting tweets:", err);
    return { success: false, error: "Failed to fetch tweet" };
  }
}

export async function getTweetById(tweetId: string) {
  return getCachedTweetById(tweetId);
}

export async function likeTweet(tweetId: string) {
  const session = await getSession();
  if (!session?.user) {
    redirect("/sign-in");
  }

  try {
    // check to see if user already liked
    const existingLike = await prisma.like.findUnique({
      where: {
        userId_tweetId: {
          userId: session.user.id,
          tweetId,
        },
      },
    });

    if (existingLike) {
      // unlike the tweet
      await prisma.like.delete({
        where: {
          id: existingLike.id,
        },
      });

      // Revalidate cached data
      updateTag("tweets");
      updateTag("paginated-tweets");
      updateTag("user-tweets");
      updateTag(`tweet-${tweetId}`);
      updateTag("user-profile");
      updateTag("user-likes");

      return { success: true, action: "unliked" };
    } else {
      // like the tweet
      await prisma.like.create({
        data: {
          userId: session.user.id,
          tweetId,
        },
      });

      // Create the notification
      const tweet = await prisma.tweet.findUnique({
        where: {
          id: tweetId,
        },
        select: {
          authorId: true,
        },
      });

      if (tweet) {
        await createNotification(
          "LIKE",
          tweet.authorId,
          session.user.id,
          tweetId,
        );
      }

      // Revalidate cached data
      updateTag("tweets");
      updateTag("paginated-tweets");
      updateTag("user-tweets");
      updateTag(`tweet-${tweetId}`);
      updateTag("user-profile");
      updateTag("user-likes");

      return { success: true, action: "liked" };
    }
  } catch (err) {
    console.error("Error liking tweet:", err);
    return { success: false, error: "Failed to like tweet" };
  }
}

export async function retweetTweet(tweetId: string) {
  const session = await getSession();
  if (!session?.user) {
    redirect("/sign-in");
  }

  try {
    // check to see if user already retweeted
    const existingRetweet = await prisma.retweet.findUnique({
      where: {
        userId_tweetId: {
          userId: session.user.id,
          tweetId,
        },
      },
    });

    if (existingRetweet) {
      // undo the retweet
      await prisma.retweet.delete({
        where: {
          id: existingRetweet.id,
        },
      });

      // Revalidate cached data
      updateTag("tweets");
      updateTag("paginated-tweets");
      updateTag("user-tweets");
      updateTag(`tweet-${tweetId}`);
      updateTag("user-profile");
      updateTag("user-retweets");

      return { success: true, action: "undo-retweet" };
    } else {
      //  retweet tweet
      await prisma.retweet.create({
        data: {
          userId: session.user.id,
          tweetId,
        },
      });

      // Create the notification
      const tweet = await prisma.tweet.findUnique({
        where: {
          id: tweetId,
        },
        select: {
          authorId: true,
        },
      });

      if (tweet) {
        await createNotification(
          "RETWEET",
          tweet.authorId,
          session.user.id,
          tweetId,
        );
      }

      // Revalidate cached data
      updateTag("tweets");
      updateTag("paginated-tweets");
      updateTag("user-tweets");
      updateTag(`tweet-${tweetId}`);
      updateTag("user-profile");
      updateTag("user-retweets");

      return { success: true, action: "retweeted" };
    }
  } catch (err) {
    console.error("Error retweeting tweet:", err);
    return { success: false, error: "Failed to retweet tweet" };
  }
}

async function getCachedTweetReplies(tweetId: string) {
  "use cache";
  cacheTag("tweet-replies");
  cacheTag(`tweet-replies-${tweetId}`);
  cacheLife({ revalidate: 300 });

  try {
    const replies = await prisma.tweet.findMany({
      where: {
        parentId: tweetId,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
        likes: true,
        retweets: true,
      },
    });

    return { success: true, replies };
  } catch (err) {
    console.error("Error getting tweet replies:", err);
    return { success: false, error: "Failed to fetch tweet replies" };
  }
}

export async function getTweetReplies(tweetId: string) {
  return getCachedTweetReplies(tweetId);
}

// Removed getCachedTweets and getTweets to avoid 2MB cache limit
// Use getPaginatedTweets instead for better performance

async function getCachedPaginatedTweets(page: number = 1, limit: number = 10) {
  "use cache";
  cacheTag("tweets");
  cacheTag("paginated-tweets");
  cacheLife({ revalidate: 60 });

  try {
    const skip = (page - 1) * limit;

    const [tweets, totalCount] = await Promise.all([
      prisma.tweet.findMany({
        skip,
        take: limit,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              username: true,
              avatar: true,
            },
          },
          likes: true,
          retweets: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.tweet.count(),
    ]);

    return {
      success: true,
      tweets,
      pagination: {
        page,
        limit,
        totalCount,
        hasMore: skip + tweets.length < totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
  } catch (err) {
    console.error("Error fetching tweets:", err);
    return { success: false, error: "Failed to fetch tweets" };
  }
}

// limit = 10
// page = 1
export async function getPaginatedTweets(page: number = 1, limit: number = 10) {
  return getCachedPaginatedTweets(page, limit);
}
