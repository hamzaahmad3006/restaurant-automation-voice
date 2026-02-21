from typing import TypedDict, List, Dict, Any
from langgraph.graph import StateGraph, END
from agent import nodes

class AgentState(TypedDict):
    messages: List[Dict[str, str]]
    session_id: str
    intent: str
    order_items: List[Dict[str, Any]]
    complaint_data: Dict[str, Any]
    response: str
    audio_url: str
    recommended_item: str
    item_name: str
    checkout_pending: bool

def create_agent_graph():
    workflow = StateGraph(AgentState)

    workflow.add_node("detect_intent", nodes.detect_intent)
    workflow.add_node("handle_order", nodes.handle_order)
    workflow.add_node("handle_complaint", nodes.handle_complaint)
    workflow.add_node("handle_menu", nodes.handle_menu)
    workflow.add_node("handle_remove", nodes.handle_remove)
    workflow.add_node("handle_price", nodes.handle_price)
    workflow.add_node("handle_more_items", nodes.handle_more_items)
    workflow.add_node("handle_total", nodes.handle_total)
    workflow.add_node("handle_checkout", nodes.handle_checkout)
    workflow.add_node("handle_order_confirm", nodes.handle_order_confirm)
    workflow.add_node("handle_delivery", nodes.handle_delivery)
    workflow.add_node("handle_delivery_too_long", nodes.handle_delivery_too_long)
    workflow.add_node("handle_thanks", nodes.handle_thanks)
    workflow.add_node("handle_issue_prompt", nodes.handle_issue_prompt)
    workflow.add_node("handle_complaint_prompt", nodes.handle_complaint_prompt)
    workflow.add_node("handle_complaint_collect", nodes.handle_complaint_collect)
    workflow.add_node("handle_knowledge", nodes.handle_knowledge)
    workflow.add_node("handle_greeting", nodes.handle_greeting)
    
    def route_intent(state):
        if state["intent"] == "order":
            return "handle_order"
        if state["intent"] == "complaint":
            return "handle_complaint_prompt"
        if state["intent"] == "menu":
            return "handle_menu"
        if state["intent"] == "remove":
            return "handle_remove"
        if state["intent"] == "price":
            return "handle_price"
        if state["intent"] == "more_items":
            return "handle_more_items"
        if state["intent"] == "total":
            return "handle_total"
        if state["intent"] == "checkout":
            return "handle_checkout"
        if state["intent"] == "order_confirm":
            return "handle_order_confirm"
        if state["intent"] == "delivery":
            return "handle_delivery"
        if state["intent"] == "delivery_too_long":
            return "handle_delivery_too_long"
        if state["intent"] == "thanks":
            return "handle_thanks"
        if state["intent"] == "knowledge":
            return "handle_knowledge"
        if state["intent"] == "issue_prompt":
            return "handle_issue_prompt"
        if state["intent"] == "complaint_prompt":
            return "handle_complaint_prompt"
        if state["intent"] == "complaint_collect":
            return "handle_complaint_collect"
        if state["intent"] == "greeting":
            return "handle_greeting"
        if state["intent"] == "general":
            return "handle_knowledge"
        return "handle_knowledge"

    workflow.set_entry_point("detect_intent")
    workflow.add_conditional_edges(
        "detect_intent",
        route_intent,
        {
            "handle_order": "handle_order",
            "handle_complaint": "handle_complaint",
            "handle_menu": "handle_menu",
            "handle_remove": "handle_remove",
            "handle_price": "handle_price",
            "handle_more_items": "handle_more_items",
            "handle_total": "handle_total",
            "handle_checkout": "handle_checkout",
            "handle_order_confirm": "handle_order_confirm",
            "handle_delivery": "handle_delivery",
            "handle_delivery_too_long": "handle_delivery_too_long",
            "handle_thanks": "handle_thanks",
            "handle_knowledge": "handle_knowledge",
            "handle_issue_prompt": "handle_issue_prompt",
            "handle_complaint_prompt": "handle_complaint_prompt",
            "handle_complaint_collect": "handle_complaint_collect",
            "handle_greeting": "handle_greeting",
            END: END
        }
    )
    
    workflow.add_edge("handle_order", END)
    workflow.add_edge("handle_complaint", END)
    workflow.add_edge("handle_menu", END)
    workflow.add_edge("handle_remove", END)
    workflow.add_edge("handle_price", END)
    workflow.add_edge("handle_more_items", END)
    workflow.add_edge("handle_total", END)
    workflow.add_edge("handle_checkout", END)
    workflow.add_edge("handle_order_confirm", END)
    workflow.add_edge("handle_delivery", END)
    workflow.add_edge("handle_delivery_too_long", END)
    workflow.add_edge("handle_thanks", END)
    workflow.add_edge("handle_knowledge", END)
    workflow.add_edge("handle_greeting", END)
    workflow.add_edge("handle_issue_prompt", END)
    workflow.add_edge("handle_complaint_prompt", END)
    workflow.add_edge("handle_complaint_collect", END)

    return workflow.compile()
