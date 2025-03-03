#include <string>

class Client {
public:
    static void main_handler(int socket);
private:
    static void send_message(int socket, const std::string& message);
    static std::string receive_message(int socket);
};