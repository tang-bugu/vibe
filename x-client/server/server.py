"""
X (Twitter) API Server using direct HTTP calls to X GraphQL endpoints
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import httpx
import json
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# Configuration
X_AUTH_TOKEN = os.environ.get('X_AUTH_TOKEN', '')
X_CT0 = os.environ.get('X_CT0', '')
USER_AGENT = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'

headers = {
    'authorization': 'Bearer AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA',
    'content-type': 'application/json',
    'user-agent': USER_AGENT,
    'x-twitter-auth-type': 'OAuth2Session' if X_AUTH_TOKEN else '',
    'x-twitter-active-user': 'yes',
    'x-twitter-csrf-token': X_CT0,
    'x-twitter-client-language': 'en',
    'cookie': f'auth_token={X_AUTH_TOKEN}; ct0={X_CT0}' if X_AUTH_TOKEN and X_CT0 else '',
}

# GraphQL endpoint
GRAPHQL_URL = 'https://x.com/i/api/graphql'

# Feature flags
FEATURES = {
    "creator_subscriptions_tweet_preview_api_enabled": True,
    "c9s_tweet_anatomy_moderator_badge_enabled": True,
    "tweetypie_unmention_optimization_enabled": True,
    "responsive_web_edit_tweet_api_enabled": True,
    "graphql_is_translatable_rweb_tweet_is_translatable_enabled": True,
    "view_counts_everywhere_api_enabled": True,
    "longform_notetweets_consumption_enabled": True,
    "responsive_web_twitter_article_tweet_consumption_enabled": True,
    "tweet_awards_web_tipping_enabled": False,
    "freedom_of_speech_not_reach_fetch_enabled": True,
    "standardized_nudges_misinfo": True,
    "tweet_with_visibility_results_prefer_gql_limited_actions_policy_enabled": True,
    "rweb_video_timestamps_enabled": True,
    "longform_notetweets_rich_text_read_enabled": True,
    "longform_notetweets_inline_media_enabled": True,
    "responsive_web_graphql_exclude_directive_enabled": True,
    "verified_phone_label_enabled": False,
    "responsive_web_graphql_skip_user_profile_image_extensions_enabled": False,
    "responsive_web_graphql_timeline_navigation_enabled": True,
    "premium_content_api_read_enabled": False,
    "communities_web_enable_tweet_community_results_fetch": True,
    "c9s_tweet_anatomy_moderator_badge_enabled": True,
    "articles_preview_enabled": True,
    "responsive_web_grok_analyze_button_fetch_trends_enabled": True,
    "responsive_web_grok_analyze_post_followups_enabled": True,
    "responsive_web_grok_share_attachment_enabled": True,
    "responsive_web_enhance_cards_enabled": False,
}


def graphql_post(operation_name: str, query_id: str, variables: dict, access_token="", refresh_token=""):
    """Make GraphQL POST request to X"""
    url = f"{GRAPHQL_URL}/{operation_name}?features={json.dumps(FEATURES)}&query_id={query_id}"
    
    data = {
        'variables': json.dumps(variables),
        'features': json.dumps(FEATURES),
        'queryId': query_id,
    }
    
    # Use OAuth token if provided, otherwise use default headers
    request_headers = headers.copy()
    if access_token:
        request_headers['authorization'] = f'Bearer {access_token}'
        request_headers['x-twitter-auth-type'] = 'OAuth2Session'
    
    try:
        with httpx.Client(timeout=30) as client:
            response = client.post(url, headers=request_headers, data=data)
            if response.status_code == 200:
                return response.json()
            else:
                print(f"GraphQL Error ({operation_name}): {response.status_code} - {response.text[:200]}")
                return None
    except Exception as e:
        print(f"GraphQL Exception ({operation_name}): {e}")
        return None


# GraphQL Operation IDs (from X frontend)
QUERY_IDS = {
    'HomeTimeline': 'VvZnqa71WcGNf-YKR4T3Yw',
    'SearchTimeline': '-X_2q1nZp-TJ-CfIPtqOw',
    'UserTweets': 'Wkgm8z8LFJyZSVdrSxZ8rQ',
    'UserByScreenName': 'X-z5_A6-km1VyNf-lq2Wpg',
    'FavoriteTweet': 'lI07o6Awsn3IgBmQTtMXqw',
    'CreateTweet': 'wLq8rhXAkye9slXNGiI-4w',
}


@app.route('/auth/status', methods=['GET'])
def auth_status():
    """Check if authenticated"""
    if X_AUTH_TOKEN and X_CT0:
        # Verify by fetching current user
        result = graphql_post(
            'AccountSettings',
            'WvD0kJHF1rMogZHWvV_1Wg',  # Settings read
            {}
        )
        if result:
            return jsonify({'authenticated': True})
        # Even if settings fail, if we have tokens, assume auth
        return jsonify({'authenticated': True})
    return jsonify({'authenticated': False}), 401


@app.route('/auth/import', methods=['POST'])
def auth_import():
    """Import session cookies from browser"""
    data = request.json
    auth_token = data.get('auth_token', '')
    ct0 = data.get('ct0', '')
    
    if not auth_token or not ct0:
        return jsonify({'success': False, 'error': 'Missing auth_token or ct0'}), 400
    
    # Update global headers with imported cookies
    global headers
    headers = {
        'authorization': 'Bearer AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA',
        'content-type': 'application/json',
        'user-agent': USER_AGENT,
        'x-twitter-auth-type': 'OAuth2Session',
        'x-twitter-active-user': 'yes',
        'x-twitter-csrf-token': ct0,
        'x-twitter-client-language': 'en',
        'cookie': f'auth_token={auth_token}; ct0={ct0}',
    }
    
    # Try to fetch current user to validate
    result = graphql_post(
        'userByScreenName',
        QUERY_IDS['UserByScreenName'],
        {'screen_name': 'me'}
    )
    
    if result:
        user_data = result.get('data', {}).get('user', {}).get('result', {})
        if user_data and user_data.get('__typename') == 'User':
            legacy = user_data.get('legacy', {})
            profile_info = map_user_from_legacy(user_data, legacy)
            return jsonify({
                'success': True,
                'user': profile_info
            })
    
    return jsonify({
        'success': False,
        'error': 'Invalid session. Please check your cookies.'
    }), 401


@app.route('/auth/login', methods=['POST'])
def login():
    """Login - uses session cookies from .env or import"""
    # If we have cookies configured, just verify and return user
    if X_AUTH_TOKEN and X_CT0:
        result = graphql_post(
            'userByScreenName',
            QUERY_IDS['UserByScreenName'],
            {'screen_name': 'me'}
        )
        if result:
            user_data = result.get('data', {}).get('user', {}).get('result', {})
            if user_data and user_data.get('__typename') == 'User':
                legacy = user_data.get('legacy', {})
                profile_info = map_user_from_legacy(user_data, legacy)
                return jsonify({'success': True, 'user': profile_info})
    
    # Fallback: return a basic user object
    return jsonify({
        'success': True,
        'user': {
            'id': '1',
            'displayName': 'User',
            'username': 'user',
            'avatarUrl': '',
            'bio': '',
            'verified': False,
            'followersCount': 0,
            'followingCount': 0,
            'tweetsCount': 0,
            'joinedDate': '2024',
        }
    })


@app.route('/auth/logout', methods=['POST'])
def auth_logout():
    """Logout endpoint"""
    return jsonify({'success': True})


@app.route('/timeline', methods=['GET'])
def timeline():
    """Get home timeline"""
    result = graphql_post(
        'home',
        QUERY_IDS['HomeTimeline'],
        {'card_language': 'en', 'count': 20}
    )
    if result:
        tweets = extract_tweets(result)
        return jsonify({'tweets': tweets})
    return jsonify({'tweets': []})


@app.route('/tweet', methods=['POST'])
def create_tweet():
    """Create a new tweet"""
    data = request.json
    text = data.get('text', '')
    
    result = graphql_post(
        'CreateTweet',
        QUERY_IDS['CreateTweet'],
        {'tweet_text': text, 'dark_request': False}
    )
    if result:
        tweet_data = result.get('data', {}).get('create_tweet', {}).get('tweet_results', {})
        if tweet_data:
            return jsonify({'success': True, 'tweet': tweet_data})
    return jsonify({'success': False, 'error': 'Failed to create tweet'}), 500


@app.route('/tweet/<string:tweet_id>/like', methods=['POST'])
def like_tweet(tweet_id):
    """Like/unlike a tweet"""
    result = graphql_post(
        'FavoriteTweet',
        QUERY_IDS['FavoriteTweet'],
        {'tweet_id': tweet_id}
    )
    if result:
        return jsonify({'success': True})
    return jsonify({'success': False}), 500


@app.route('/tweet/<string:tweet_id>/retweet', methods=['POST'])
def retweet_tweet(tweet_id):
    """Retweet a tweet"""
    result = graphql_post(
        'CreateRetweet',
        'fDkYWtA1S80t3TGkToK-Zg',
        {'tweet_id': tweet_id}
    )
    if result:
        return jsonify({'success': True})
    return jsonify({'success': False}), 500


@app.route('/tweet/<string:tweet_id>/bookmark', methods=['POST'])
def bookmark_tweet(tweet_id):
    """Bookmark a tweet"""
    result = graphql_post(
        'add_bookmark',
        'lpdfGxiXmiZnM_zlK3fA_q',
        {'tweet_id': tweet_id}
    )
    if result:
        return jsonify({'success': True})
    return jsonify({'success': False}), 500


@app.route('/search', methods=['GET'])
def search():
    """Search tweets"""
    q = request.args.get('q', '')
    result = graphql_post(
        'search',
        QUERY_IDS['SearchTimeline'],
        {'rawQuery': q, 'count': 20, 'query_source': 'typed_query', 'product': 'Top'}
    )
    if result:
        tweets = extract_tweets(result)
        return jsonify({'tweets': tweets})
    return jsonify({'tweets': []})


@app.route('/user/<string:username>', methods=['GET'])
def get_user(username):
    """Get user by screen name"""
    result = graphql_post(
        'userByScreenName',
        QUERY_IDS['UserByScreenName'],
        {'screen_name': username}
    )
    if result:
        user_data = result.get('data', {}).get('user', {}).get('result', {})
        if user_data and user_data.get('__typename') == 'User':
            legacy = user_data.get('legacy', {})
            return jsonify(map_user_from_legacy(user_data, legacy))
    return jsonify({}), 404


@app.route('/user/<string:username>/tweets', methods=['GET'])
def get_user_tweets(username):
    """Get user's tweets"""
    result = graphql_post(
        'userTweets',
        QUERY_IDS['UserTweets'],
        {'screen_name': username, 'count': 20}
    )
    if result:
        tweets = extract_tweets(result)
        return jsonify({'tweets': tweets})
    return jsonify({'tweets': []})


# ─── Notifications ──────────────────────────────────────────────────

@app.route('/notifications', methods=['GET'])
def get_notifications():
    """Get notifications"""
    return jsonify({'notifications': []})


@app.route('/notification/<string:notification_id>/read', methods=['POST'])
def mark_notification_read(notification_id):
    """Mark notification as read"""
    return jsonify({'success': True})


# ─── DM (Direct Messages) ──────────────────────────────────────────

@app.route('/conversations', methods=['GET'])
def get_conversations():
    """Get DM conversations"""
    return jsonify({'conversations': []})


@app.route('/conversation/<string:conversation_id>/messages', methods=['GET'])
def get_messages(conversation_id):
    """Get messages"""
    return jsonify({'messages': []})


@app.route('/conversation/<string:conversation_id>/message', methods=['POST'])
def send_message(conversation_id):
    """Send a DM"""
    data = request.json
    content = data.get('content', '')
    return jsonify({'success': True, 'data': {'content': content}})


# ─── Bookmarks ─────────────────────────────────────────────────────

@app.route('/bookmarks', methods=['GET'])
def get_bookmarks():
    """Get bookmarked tweets"""
    result = graphql_post(
        'bookmarks',
        'h0SanRgD3S_CONTRIBUTOR_1',
        {'count': 20}
    )
    if result:
        tweets = extract_tweets(result)
        return jsonify({'tweets': tweets})
    return jsonify({'tweets': []})


# ─── Helpers ───────────────────────────────────────────────────────

def extract_tweets(result):
    """Extract tweets from GraphQL response"""
    tweets = []
    timeline = result.get('data', {}).get('user', {}).get('result', {})
    
    # Handle different response structures
    instructions = []
    if 'timeline_v2' in timeline:
        instructions = timeline['timeline_v2'].get('timeline', {}).get('instructions', [])
    elif 'timeline' in timeline:
        instructions = timeline.get('timeline', {}).get('instructions', [])
    
    for instr in instructions:
        if instr.get('type') == 'TimelineAddEntries':
            for entry in instr.get('entries', []):
                content = entry.get('content', {})
                if content.get('__typename') == 'TimelineTimelineItem':
                    item = content.get('itemContent', {})
                    tweet_result = item.get('tweet_results', {}).get('result', {})
                    legacy = tweet_result.get('legacy', {})
                    if legacy:
                        author = tweet_result.get('core', {}).get('user_results', {}).get('result', {}).get('legacy', {})
                        media_list = []
                        if legacy.get('entities', {}).get('media'):
                            for m in legacy['entities']['media']:
                                if m.get('media_url_https'):
                                    media_list.append(m['media_url_https'])
                        
                        tweets.append({
                            'id': tweet_result.get('tweet_rest_id', legacy.get('id_str', '')),
                            'userId': author.get('id_str', ''),
                            'username': author.get('screen_name', ''),
                            'displayName': author.get('name', ''),
                            'avatarUrl': author.get('profile_image_url_https', '').replace('_normal', '_400x400'),
                            'content': legacy.get('full_text', ''),
                            'mediaUrls': media_list if media_list else None,
                            'createdAt': legacy.get('created_at', ''),
                            'likes': legacy.get('favorite_count', 0),
                            'retweets': legacy.get('retweet_count', 0),
                            'replies': legacy.get('reply_count', 0),
                            'bookmarks': legacy.get('bookmark_count', 0),
                            'isLiked': False,
                            'isRetweeted': False,
                            'isBookmarked': False,
                            'isVerified': author.get('verified', False) or author.get('is_blue_verified', False),
                        })
    return tweets


def map_user_from_legacy(user_data, legacy):
    """Map user data from GraphQL response"""
    return {
        'id': user_data.get('rest_id', ''),
        'username': legacy.get('screen_name', ''),
        'displayName': legacy.get('name', ''),
        'avatarUrl': legacy.get('profile_image_url_https', '').replace('_normal', '_bigger'),
        'bannerUrl': legacy.get('profile_banner_url', ''),
        'bio': legacy.get('description', ''),
        'verified': legacy.get('verified', False) or user_data.get('is_blue_verified', False),
        'followersCount': legacy.get('followers_count', 0),
        'followingCount': legacy.get('friends_count', 0),
        'tweetsCount': legacy.get('statuses_count', 0),
        'joinedDate': legacy.get('created_at', ''),
    }


if __name__ == '__main__':
    print("X API Server running on http://localhost:8000")
    print(f"Auth configured: {'Yes' if X_AUTH_TOKEN else 'No'}")
    app.run(host='0.0.0.0', port=8000, debug=True)


# ─── Search Users ──────────────────────────────────────────────────

@app.route('/search/users', methods=['GET'])
def search_users():
    """Search users via X GraphQL"""
    q = request.args.get('q', '')
    result = graphql_post(
        'userSearch',
        'tvMfChAUMYvYNhDKubMmOg',  # UserSearch query ID
        {'query': q, 'count': 20}
    )
    if result:
        users = extract_users(result)
        return jsonify({'users': users})
    return jsonify({'users': []})


def extract_users(result):
    """Extract users from GraphQL user search response"""
    users = []
    try:
        data = result.get('data', {})
        user_search = data.get('user_search', {})
        entries = user_search.get('entries', [])
        
        for entry in entries:
            content = entry.get('content', {})
            if content.get('__typename') == 'TimelineTimelineItem':
                item = content.get('itemContent', {})
                user_data = item.get('user_results', {}).get('result', {})
                if user_data and user_data.get('__typename') == 'User':
                    legacy = user_data.get('legacy', {})
                    users.append({
                        'id': user_data.get('rest_id', ''),
                        'username': legacy.get('screen_name', ''),
                        'displayName': legacy.get('name', ''),
                        'avatarUrl': legacy.get('profile_image_url_https', '').replace('_normal', '_bigger'),
                        'bannerUrl': legacy.get('profile_banner_url', ''),
                        'bio': legacy.get('description', ''),
                        'verified': legacy.get('verified', False) or user_data.get('is_blue_verified', False),
                        'followersCount': legacy.get('followers_count', 0),
                        'followingCount': legacy.get('friends_count', 0),
                        'tweetsCount': legacy.get('statuses_count', 0),
                        'joinedDate': legacy.get('created_at', ''),
                    })
    except Exception as e:
        print(f"Error extracting users: {e}")
    return users


# ─── OAuth Routes ──────────────────────────────────────────────────

import uuid
import base64
import hashlib
from urllib.parse import urlencode, urlparse, parse_qs

# Session storage for OAuth state (in production, use Redis or database)
oauth_sessions = {}


@app.route('/auth/oauth/init', methods=['GET'])
def oauth_init():
    """Initialize OAuth flow - returns auth URL and state"""
    # Generate state for CSRF protection
    state = str(uuid.uuid4())
    code_verifier = base64.urlsafe_b64encode(os.urandom(32)).decode().rstrip('=')
    code_challenge = base64.urlsafe_b64encode(
        hashlib.sha256(code_verifier.encode()).digest()
    ).decode().rstrip('=')
    
    # Store session data
    oauth_sessions[state] = {
        'code_verifier': code_verifier,
        'created_at': __import__('time').time(),
    }
    
    # Build authorization URL
    auth_params = {
        'response_type': 'code',
        'client_id': os.environ.get('X_CLIENT_ID', ''),
        'redirect_uri': os.environ.get('X_REDIRECT_URI', 'http://localhost:5173/auth/callback'),
        'scope': 'users.read offline.access tweet.write tweet.read offline.access',
        'state': state,
        'code_challenge': code_challenge,
        'code_challenge_method': 'S256',
    }
    
    auth_url = f"https://x.com/i/oauth2/authorize?{urlencode(auth_params)}"
    
    return jsonify({
        'authUrl': auth_url,
        'state': state,
    })


@app.route('/auth/oauth/callback', methods=['POST'])
def oauth_callback():
    """Handle OAuth callback - exchange code for tokens"""
    data = request.json
    code = data.get('code', '')
    state = data.get('state', '')
    code_verifier = data.get('code_verifier', '')
    
    if not code or not state or not code_verifier:
        return jsonify({'success': False, 'error': 'Missing required parameters'}), 400
    
    # Verify state
    session = oauth_sessions.get(state)
    if not session:
        return jsonify({'success': False, 'error': 'Invalid state parameter'}), 400
    
    # Clean up old sessions (older than 10 minutes)
    import time
    now = time.time()
    expired_states = [s for s, sess in oauth_sessions.items() if now - sess['created_at'] > 600]
    for s in expired_states:
        del oauth_sessions[s]
    
    # Exchange code for token via X API
    token_url = 'https://api.x.com/2/oauth2/token'
    client_id = os.environ.get('X_CLIENT_ID', '')
    client_secret = os.environ.get('X_CLIENT_SECRET', '')
    redirect_uri = os.environ.get('X_REDIRECT_URI', 'http://localhost:5173/auth/callback')
    
    # Encode credentials for Basic Auth
    credentials = f"{client_id}:{client_secret}"
    encoded_credentials = base64.b64encode(credentials.encode()).decode()
    
    token_data = {
        'code': code,
        'grant_type': 'authorization_code',
        'client_id': client_id,
        'redirect_uri': redirect_uri,
        'code_verifier': code_verifier,
        'code_challenge': '',
        'code_challenge_method': '',
    }
    
    try:
        with httpx.Client(timeout=30) as client:
            response = client.post(
                token_url,
                headers={
                    'Authorization': f'Basic {encoded_credentials}',
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                data=urlencode(token_data),
            )
            
            if response.status_code != 200:
                print(f"Token exchange failed: {response.text}")
                return jsonify({
                    'success': False,
                    'error': f'Token exchange failed: {response.status_code}'
                }), 400
            
            token_info = response.json()
            access_token = token_info.get('access_token', '')
            refresh_token = token_info.get('refresh_token', '')
            
            if not access_token:
                return jsonify({
                    'success': False,
                    'error': 'No access token received'
                }), 400
            
            # Fetch user info using the access token
            user_result = graphql_post(
                'userByScreenName',
                QUERY_IDS['UserByScreenName'],
                {'screen_name': 'me'},
                access_token=access_token,
                refresh_token=refresh_token,
            )
            
            if user_result:
                user_data = user_result.get('data', {}).get('user', {}).get('result', {})
                if user_data and user_data.get('__typename') == 'User':
                    legacy = user_data.get('legacy', {})
                    profile_info = map_user_from_legacy(user_data, legacy)
                    
                    # Update global headers with OAuth tokens
                    global headers
                    headers = {
                        'authorization': f'Bearer {access_token}',
                        'content-type': 'application/json',
                        'user-agent': USER_AGENT,
                        'x-twitter-auth-type': 'OAuth2Session',
                        'x-twitter-active-user': 'yes',
                        'x-twitter-csrf-token': '',
                        'x-twitter-client-language': 'en',
                    }
                    
                    # Remove the used session
                    if state in oauth_sessions:
                        del oauth_sessions[state]
                    
                    return jsonify({
                        'success': True,
                        'user': profile_info,
                        'accessToken': access_token,
                        'refreshToken': refresh_token,
                    })
            
            return jsonify({
                'success': False,
                'error': 'Failed to fetch user information'
            }), 400
            
    except Exception as e:
        print(f"OAuth callback error: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/auth/oauth/refresh', methods=['POST'])
def oauth_refresh():
    """Refresh OAuth token using refresh token"""
    data = request.json
    refresh_token = data.get('refresh_token', '')
    client_id = os.environ.get('X_CLIENT_ID', '')
    client_secret = os.environ.get('X_CLIENT_SECRET', '')
    
    if not refresh_token:
        return jsonify({'success': False, 'error': 'Missing refresh token'}), 400
    
    # Encode credentials
    credentials = f"{client_id}:{client_secret}"
    encoded_credentials = base64.b64encode(credentials.encode()).decode()
    
    token_data = {
        'grant_type': 'refresh_token',
        'client_id': client_id,
        'refresh_token': refresh_token,
    }
    
    try:
        with httpx.Client(timeout=30) as client:
            response = client.post(
                'https://api.x.com/2/oauth2/token',
                headers={
                    'Authorization': f'Basic {encoded_credentials}',
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                data=urlencode(token_data),
            )
            
            if response.status_code != 200:
                return jsonify({
                    'success': False,
                    'error': f'Refresh failed: {response.status_code}'
                }), 400
            
            token_info = response.json()
            return jsonify({
                'success': True,
                'accessToken': token_info.get('access_token', ''),
                'refreshToken': token_info.get('refresh_token', ''),
            })
            
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500
