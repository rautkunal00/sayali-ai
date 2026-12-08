import os
import logging
import importlib.util
from typing import Optional, Dict, Any, List
from .registry import skill_registry, BaseSkill, SkillMetadata

logger = logging.getLogger("sayali.skills")

class PluginLoader:
    def __init__(self, plugins_dir: str = "./skills"):
        self.plugins_dir = plugins_dir
    
    def load_plugins(self) -> List[str]:
        loaded = []
        if not os.path.exists(self.plugins_dir):
            return loaded
        
        for filename in os.listdir(self.plugins_dir):
            if filename.endswith(".py") and not filename.startswith("_"):
                skill_name = filename[:-3]
                plugin_path = os.path.join(self.plugins_dir, filename)
                
                try:
                    spec = importlib.util.spec_from_file_location(skill_name, plugin_path)
                    if spec and spec.loader:
                        module = importlib.util.module_from_spec(spec)
                        spec.loader.exec_module(module)
                        
                        for attr_name in dir(module):
                            attr = getattr(module, attr_name)
                            if (isinstance(attr, type) and 
                                issubclass(attr, BaseSkill) and 
                                attr is not BaseSkill):
                                skill_instance = attr()
                                skill_registry.register(skill_name, skill_instance)
                                loaded.append(skill_name)
                                break
                except Exception as e:
                    logger.error(f"Failed to load plugin {skill_name}: {e}")
        
        return loaded
    
    def load_plugin(self, plugin_path: str, skill_class: type) -> bool:
        try:
            skill_name = plugin_path.split("/")[-1].replace(".py", "")
            skill_instance = skill_class()
            skill_registry.register(skill_name, skill_instance)
            return True
        except Exception as e:
            logger.error(f"Failed to load plugin from {plugin_path}: {e}")
            return False