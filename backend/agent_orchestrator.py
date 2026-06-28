import networkx as nx
import random
import os
import json
import asyncio
from groq import AsyncGroq
from dotenv import load_dotenv

load_dotenv()

# Initialize Groq Client
client = AsyncGroq(api_key=os.getenv("GROQ_API_KEY"))

STATES = ["Inactive", "Watched", "Liked", "Commented", "Shared"]
PLATFORMS = ["TikTok", "X/Twitter", "LinkedIn"]

def generate_swarm_graph(num_nodes=1000, num_clusters=5):
    """
    Generates a graph with distinct echo chambers using stochastic block model.
    """
    # Define block sizes
    sizes = [num_nodes // num_clusters] * num_clusters
    sizes[-1] += num_nodes % num_clusters # Add remainder to last cluster
    
    # Define probability matrix (high inside cluster, low across clusters)
    p_in = 0.1
    p_out = 0.005
    probs = [[p_in if i == j else p_out for j in range(num_clusters)] for i in range(num_clusters)]
    
    G = nx.stochastic_block_model(sizes, probs, seed=42)
    
    # Assign persona parameters to each node
    for i in G.nodes():
        cluster_id = G.nodes[i]['block']
        G.nodes[i].update({
            "id": i,
            "cluster": cluster_id,
            "state": "Inactive",
            "influence": round(random.uniform(0.1, 1.0), 2),
            "attention_span": round(random.uniform(1.0, 10.0), 1),
            "platform_bias": random.choice(PLATFORMS),
            "persona_trait": get_persona_for_cluster(cluster_id)
        })
    return G

def get_persona_for_cluster(cluster_id):
    personas = [
        "Tech-Skeptic GenZ",
        "Crypto-Optimist Millennial",
        "Corporate LinkedIn Hustler",
        "Pop-Culture Enthusiast",
        "Political Debater"
    ]
    return personas[cluster_id % len(personas)]

async def generate_ab_hooks(transcript: str):
    """
    Agent Level 3: Proactive Advisor & A/B Mutation Engine
    Generates 3 hook variations for the transcript.
    """
    prompt = f"""
    You are an expert social media virality consultant.
    Read the following transcript/concept:
    "{transcript}"
    
    Generate 3 highly engaging, alternative hooks/headlines for this content. 
    Format as a JSON array of strings. Output ONLY the JSON array.
    """
    try:
        response = await client.chat.completions.create(
            model="llama3-70b-8192",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=200,
        )
        content = response.choices[0].message.content.strip()
        # Parse json if it's there
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0]
        elif "```" in content:
            content = content.split("```")[1].split("```")[0]
            
        return json.loads(content)
    except Exception as e:
        print(f"Error generating hooks: {e}")
        return ["Hook 1: Did you know?", "Hook 2: The secret is...", "Hook 3: Stop doing this!"]

async def generate_agent_comment(node_data, content_transcript: str):
    """
    Live Adversarial Debate Tunnel: Generates a contextual comment for a node.
    """
    persona = node_data.get("persona_trait")
    platform = node_data.get("platform_bias")
    
    prompt = f"""
    You are a social media user with the persona: {persona}.
    You are replying on {platform} to the following content:
    "{content_transcript}"
    
    Write a short, realistic 1-2 sentence comment. It can be positive, negative, or a hot take.
    Output ONLY the comment text.
    """
    try:
        response = await client.chat.completions.create(
            model="llama3-8b-8192",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.8,
            max_tokens=50,
        )
        return response.choices[0].message.content.strip().replace('"', '')
    except Exception as e:
        return "Interesting point."

class SimulationEngine:
    def __init__(self, num_nodes=500): # Downscaled to 500 for demo smoothness
        self.graph = generate_swarm_graph(num_nodes=num_nodes)
        self.active = False
        self.tick_rate = 0.5 # seconds
        self.transcript = ""
        self.current_stats = {
            "views": 0,
            "likes": 0,
            "comments": 0,
            "shares": 0,
            "virality_score": 0.0
        }

    def get_graph_data(self):
        # Format for D3.js
        nodes = [{"id": n, **self.graph.nodes[n]} for n in self.graph.nodes()]
        edges = [{"source": u, "target": v} for u, v in self.graph.edges()]
        return {"nodes": nodes, "links": edges}

    def start_simulation(self, transcript: str, mode: str):
        self.transcript = transcript
        self.active = True
        # Reset states
        for i in self.graph.nodes():
            self.graph.nodes[i]['state'] = "Inactive"
        self.current_stats = {k: 0 for k in self.current_stats}
        
        # Seed initial node
        seed_node = random.choice(list(self.graph.nodes()))
        self.graph.nodes[seed_node]['state'] = "Shared"
        return seed_node

    async def tick(self):
        """
        Processes one step of the propagation matrix.
        Returns a list of updates (node state changes, generated comments).
        """
        if not self.active:
            return None
            
        updates = []
        new_states = {}
        comment_tasks = []
        
        # Determine propagation based on neighbors
        for node in self.graph.nodes():
            current_state = self.graph.nodes[node]['state']
            if current_state == "Inactive":
                # Probability to watch based on neighbors sharing
                shared_neighbors = sum(1 for n in self.graph.neighbors(node) if self.graph.nodes[n]['state'] == "Shared")
                if shared_neighbors > 0 and random.random() < (0.1 * shared_neighbors):
                    new_states[node] = "Watched"
                    self.current_stats["views"] += 1
            elif current_state == "Watched":
                r = random.random()
                if r < 0.2:
                    new_states[node] = "Liked"
                    self.current_stats["likes"] += 1
                elif r < 0.25:
                    new_states[node] = "Commented"
                    self.current_stats["comments"] += 1
                    # Queue async comment generation
                    comment_tasks.append((node, generate_agent_comment(self.graph.nodes[node], self.transcript)))
            elif current_state == "Liked" or current_state == "Commented":
                if random.random() < 0.1 * self.graph.nodes[node]['influence']:
                    new_states[node] = "Shared"
                    self.current_stats["shares"] += 1
                    
        for node, state in new_states.items():
            self.graph.nodes[node]['state'] = state
            updates.append({"type": "state_change", "node": node, "state": state})
            
        # Resolve all comments concurrently
        if comment_tasks:
            nodes = [n for n, t in comment_tasks]
            tasks = [t for n, t in comment_tasks]
            results = await asyncio.gather(*tasks, return_exceptions=True)
            for node, comment in zip(nodes, results):
                if isinstance(comment, Exception):
                    comment = "Interesting point."
                updates.append({"type": "comment", "node": node, "text": comment, "persona": self.graph.nodes[node]['persona_trait']})
            
        # Update virality score
        self.current_stats["virality_score"] = (self.current_stats["likes"] + self.current_stats["comments"] * 2 + self.current_stats["shares"] * 5) / max(1, self.current_stats["views"])
            
        return {
            "updates": updates,
            "stats": self.current_stats
        }
