#include <unistd.h>
#include <string>
#include <iostream>
#include <unordered_map>
#include <vector>

class Algorithm {
public:
    static void update_views(std::string& video_id, std::string& user_id);
    static void get_suggestions(std::string& user_id);
private:
    // List of videos with each user that has viewed them
    static std::unordered_map<std::string, std::vector<std::string>> video_views;
};